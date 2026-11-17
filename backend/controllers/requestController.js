import { supabaseAdmin } from '../config/supabase.js';

export const createRequest = async (req, res) => {
  try {
    const {
      user_id,
      type,
      purpose,
      subject,
      location,
      address,
      course,
      year,
      block,
      start_of_use,
      end_of_use,
      endorsing_professor,
      selectedEquipments,
      selectedResource
    } = req.body;

    const normalizedType = (type || '').toLowerCase() === 'resource' ? 'resource' : 'equipment';

    if (!user_id) {
      return res.status(400).json({ error: 'User session is missing. Please log in again.' });
    }
    if (!purpose || !start_of_use || !end_of_use) {
      return res.status(400).json({ error: 'Missing required request schedule or purpose details.' });
    }

    const parsedYear = year ? parseInt(String(year).replace(/\D/g, ''), 10) : null;

    // Validate dates
    const startDate = new Date(start_of_use);
    const endDate = new Date(end_of_use);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date/time format for start or end of use.' });
    }

    // 1. Insert Master Record into request_form_tbl
    const { data: reqForm, error: reqFormError } = await supabaseAdmin
      .from('request_form_tbl')
      .insert({
        user_id,
        type: normalizedType,
        status: 'pending',
        reviewed_by: null, // Strictly BLANK
        purpose,
        subject: normalizedType === 'equipment' ? (subject || null) : null,
        location: normalizedType === 'equipment' ? (location || null) : null,
        address: normalizedType === 'resource' ? (address || null) : null,
        course: course || null,
        year: parsedYear >= 1 && parsedYear <= 4 ? parsedYear : null,
        block: block || null,
        start_of_use: startDate.toISOString(),
        end_of_use: endDate.toISOString(),
        endorsing_professor: normalizedType === 'equipment' ? (endorsing_professor || null) : null
      })
      .select('reqform_id')
      .single();

    if (reqFormError) throw reqFormError;

    const reqform_id = reqForm.reqform_id;

    // 2. Insert Child Record(s) linked by reqform_id Foreign Key
    if (normalizedType === 'equipment') {
      if (!Array.isArray(selectedEquipments) || selectedEquipments.length === 0) {
        await supabaseAdmin.from('request_form_tbl').delete().eq('reqform_id', reqform_id);
        return res.status(400).json({ error: 'No equipment items were provided in the request.' });
      }

      const equipmentRows = selectedEquipments.map((item) => ({
        reqform_id,
        equipment_id: Number(item.equipment_id),
        quantity_requested: Number(item.quantity_requested || item.quantity || 1)
      }));

      const { error: eqError } = await supabaseAdmin
        .from('equipment_request_tbl')
        .insert(equipmentRows);

      if (eqError) {
        // Rollback parent row if child insert fails
        await supabaseAdmin.from('request_form_tbl').delete().eq('reqform_id', reqform_id);
        throw eqError;
      }
    } else {
      const resourceId = selectedResource?.resource_id;
      if (!resourceId) {
        await supabaseAdmin.from('request_form_tbl').delete().eq('reqform_id', reqform_id);
        return res.status(400).json({ error: 'No learning resource ID was provided in the request.' });
      }

      const { error: resError } = await supabaseAdmin
        .from('resource_request_tbl')
        .insert({
          reqform_id,
          resource_id: Number(resourceId)
        });

      if (resError) {
        // Rollback parent row if child insert fails
        await supabaseAdmin.from('request_form_tbl').delete().eq('reqform_id', reqform_id);
        throw resError;
      }
    }

    return res.status(201).json({
      success: true,
      reqform_id
    });
  } catch (err) {
    console.error('Error submitting request:', err);
    return res.status(500).json({
      error: err.message || 'Failed to save your request to the database. Please try again.'
    });
  }
};

export const getUserRequests = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required.' });
    }

    const { data, error } = await supabaseAdmin
      .from('request_form_tbl')
      .select(`
        reqform_id,
        user_id,
        type,
        status,
        purpose,
        subject,
        location,
        address,
        course,
        year,
        block,
        start_of_use,
        end_of_use,
        endorsing_professor,
        cancellation_reason,
        cancelled_at,
        rejection_reason,
        claimed_at,
        returned_at,
        created_at,
        equipment_request_tbl (
          eqreq_id,
          equipment_id,
          quantity_requested,
          equipment_list_tbl (
            equipment_id,
            equipment_name,
            category,
            model_code,
            model_name,
            specification
          )
        ),
        resource_request_tbl (
          resreq_id,
          resource_id,
          resource_list_tbl (
            resource_id,
            resource_code,
            title,
            authors,
            year,
            course,
            category,
            abstract
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return res.status(200).json({
      success: true,
      data: data || []
    });
  } catch (err) {
    console.error('Error fetching user requests:', err.message);
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to fetch requests.'
    });
  }
};

export const cancelRequest = async (req, res) => {
  try {
    const { reqformId } = req.params;
    const { user_id, cancellation_reason } = req.body || {};

    if (!reqformId) {
      return res.status(400).json({ error: 'Request Form ID is required.' });
    }

    // Check existing request
    const { data: existing, error: findError } = await supabaseAdmin
      .from('request_form_tbl')
      .select('reqform_id, user_id, status')
      .eq('reqform_id', reqformId)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    if (user_id && existing.user_id !== user_id) {
      return res.status(403).json({ error: 'You are not authorized to cancel this request.' });
    }

    if ((existing.status || '').toLowerCase() !== 'pending') {
      return res.status(400).json({ error: 'Only pending requests can be cancelled.' });
    }

    const { data, error } = await supabaseAdmin
      .from('request_form_tbl')
      .update({
        status: 'cancelled',
        cancellation_reason: cancellation_reason || 'Cancelled by the borrower.',
        cancelled_at: new Date().toISOString()
      })
      .eq('reqform_id', reqformId)
      .select()
      .single();

    if (error) throw error;

    return res.status(200).json({
      success: true,
      message: 'Request cancelled successfully.',
      data
    });
  } catch (err) {
    console.error('Error cancelling request:', err.message);
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to cancel request.'
    });
  }
};
