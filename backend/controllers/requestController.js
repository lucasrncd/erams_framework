import { supabaseAdmin } from '../config/supabase.js';
import { sendRequestStatusEmail } from '../services/emailService.js';

export const createRequest = async (req, res) => {
  try {
    const {
      user_id,
      user_email,
      user_name,
      type,
      purpose,
      subject,
      location,
      start_of_use,
      end_of_use,
      endorsing_professor,
      selectedEquipments,
      selectedResource
    } = req.body;

    const normalizedType = (type || '').toLowerCase();
    if (!['resource', 'equipment'].includes(normalizedType)) {
      return res.status(400).json({ success: false, error: 'Request type must be equipment or resource.' });
    }

    if (!user_id) {
      return res.status(400).json({ success: false, error: 'User session is missing. Please log in again.' });
    }
    if (!purpose || !String(purpose).trim()) {
      return res.status(400).json({ success: false, error: 'Missing required request purpose details.' });
    }
    if (!start_of_use || !end_of_use) {
      return res.status(400).json({ success: false, error: 'Missing required request schedule details.' });
    }

    // Validate dates
    const startDate = new Date(start_of_use);
    const endDate = new Date(end_of_use);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ success: false, error: 'Invalid date/time format for start or end of use.' });
    }
    if (endDate.getTime() <= startDate.getTime()) {
      return res.status(400).json({ success: false, error: 'End of use must be after start of use.' });
    }

    // Pre-validate item selection before creating master record
    if (normalizedType === 'equipment') {
      if (!Array.isArray(selectedEquipments) || selectedEquipments.length === 0) {
        return res.status(400).json({ error: 'No equipment items were provided in the request.' });
      }
      const hasInvalidItem = selectedEquipments.some(
        (item) => !item || (!item.equipment_id && !item.id) || !Number.isFinite(Number(item.equipment_id || item.id)) || !Number.isFinite(Number(item.quantity_requested || item.quantity || 1)) || Number(item.quantity_requested || item.quantity || 1) < 1
      );
      if (hasInvalidItem) {
        return res.status(400).json({ success: false, error: 'Invalid equipment selection provided.' });
      }
    } else {
      const resourceId = selectedResource?.resource_id || selectedResource?.id;
      if (!resourceId || isNaN(Number(resourceId))) {
        return res.status(400).json({ success: false, error: 'No valid learning resource ID was provided in the request.' });
      }
    }

    // 1. Insert Master Record into request_form_tbl
    // NOTE: address, course, year, and block have been dropped from request_form_tbl and reside in public.profiles.
    // NEVER send address, course, year, or block in this insert.
    const { data: reqForm, error: reqFormError } = await supabaseAdmin
      .schema('public').from('request_form_tbl')
      .insert({
        user_id,
        type: normalizedType,
        status: 'pending',
        reviewed_by: null, // Strictly BLANK
        purpose: String(purpose).trim(),
        subject: normalizedType === 'equipment' ? (subject || null) : null,
        location: normalizedType === 'equipment' ? (location || null) : null,
        start_of_use: startDate.toISOString(),
        end_of_use: endDate.toISOString(),
        endorsing_professor: normalizedType === 'equipment' ? (endorsing_professor || null) : null
      })
      .select('reqform_id')
      .single();

    if (reqFormError) {
      console.error('Error inserting into request_form_tbl:', reqFormError);
      return res.status(500).json({
        success: false,
        error: reqFormError.message || 'Failed to save request form to database.'
      });
    }

    const reqform_id = reqForm.reqform_id;

    // 2. Insert Child Record(s) linked by reqform_id Foreign Key
    if (normalizedType === 'equipment') {
      const equipmentRows = selectedEquipments.map((item) => ({
        reqform_id,
        equipment_id: Number(item.equipment_id || item.id),
        quantity_requested: Number(item.quantity_requested || item.quantity || 1)
      }));

      const { error: eqError } = await supabaseAdmin
        .schema('public').from('equipment_request_tbl')
        .insert(equipmentRows);

      if (eqError) {
        // Rollback parent row if child insert fails
        console.error('Error inserting equipment child rows, rolling back request_form_tbl:', eqError);
        await supabaseAdmin.schema('public').from('request_form_tbl').delete().eq('reqform_id', reqform_id);
        return res.status(500).json({
          success: false,
          error: eqError.message || 'Failed to attach equipment items to your request. Rolled back.'
        });
      }
    } else {
      const resourceId = Number(selectedResource?.resource_id || selectedResource?.id);
      const { error: resError } = await supabaseAdmin
        .schema('public').from('resource_request_tbl')
        .insert({
          reqform_id,
          resource_id: resourceId
        });

      if (resError) {
        // Rollback parent row if child insert fails
        console.error('Error inserting resource child rows, rolling back request_form_tbl:', resError);
        await supabaseAdmin.schema('public').from('request_form_tbl').delete().eq('reqform_id', reqform_id);
        return res.status(500).json({
          success: false,
          error: resError.message || 'Failed to attach resource item to your request. Rolled back.'
        });
      }
    }

    // 3. Resolve user profile (email and name) for status notification email
    let recipientEmail = (user_email || '').trim();
    let recipientName = (user_name || '').trim() || 'Borrower';

    try {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('email, school_email, first_name, last_name')
        .eq('id', user_id)
        .single();

      if (profile) {
        if (profile.email) {
          recipientEmail = profile.email.trim();
        } else if (profile.school_email && !recipientEmail) {
          recipientEmail = profile.school_email.trim();
        }
        const resolvedName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();
        if (resolvedName) {
          recipientName = resolvedName;
        }
      }
    } catch (profileErr) {
      console.warn('Could not query profile for email notification:', profileErr.message);
    }

    // 4. Build rich items summary for the email notification
    let itemsSummary = '';
    try {
      if (normalizedType === 'equipment') {
        const eqIds = selectedEquipments
          .map((item) => Number(item.equipment_id || item.id))
          .filter(Boolean);

        if (eqIds.length > 0) {
          const { data: eqList } = await supabaseAdmin
            .from('equipment_list_tbl')
            .select('equipment_id, equipment_name, model_name')
            .in('equipment_id', eqIds);

          const eqMap = new Map((eqList || []).map((e) => [e.equipment_id, e]));
          itemsSummary = selectedEquipments
            .map((item) => {
              const eqId = Number(item.equipment_id || item.id);
              const meta = eqMap.get(eqId);
              const name = meta?.equipment_name || item.equipment_name || item.name || `Equipment #${eqId}`;
              const model = meta?.model_name || item.model_name ? ` (${meta?.model_name || item.model_name})` : '';
              const qty = Number(item.quantity_requested || item.quantity || 1);
              return `${name}${model} — Qty: ${qty}`;
            })
            .join(', ');
        }
      } else {
        const resourceId = Number(selectedResource?.resource_id || selectedResource?.id);
        if (resourceId) {
          const { data: resItem } = await supabaseAdmin
            .from('resource_list_tbl')
            .select('resource_id, title')
            .eq('resource_id', resourceId)
            .single();
          itemsSummary = resItem?.title || selectedResource?.title || `Resource #${resourceId}`;
        }
      }
    } catch (summaryErr) {
      console.warn('Could not compile items summary for email:', summaryErr.message);
    }

    // 5. Trigger Pending status notification email via Brevo SMTP
    let emailSent = false;
    try {
      const emailResult = await sendRequestStatusEmail({
        toEmail: recipientEmail,
        status: 'pending',
        recipientName,
        ticketId: reqform_id,
        requestType: normalizedType,
        purpose: String(purpose).trim(),
        startOfUse: startDate.toISOString(),
        endOfUse: endDate.toISOString(),
        itemsSummary,
      });
      emailSent = Boolean(emailResult?.success);
    } catch (emailErr) {
      console.error('Error dispatching pending status email:', emailErr.message);
      emailSent = false;
    }

    return res.status(201).json({
      success: true,
      reqform_id,
      emailSent
    });
  } catch (err) {
    console.error('Error submitting request:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to save your request to the database. Please try again.'
    });
  }
};

// GET /api/requests — schedules used by both tracks, including the signed-in borrower's own bookings.
export const getActiveRequests = async (_req, res) => {
  try {
    const pageSize = 1000;
    const data = [];
    for (let offset = 0; ; offset += pageSize) {
      const { data: page, error } = await supabaseAdmin
        .schema('public').from('request_form_tbl')
        .select(`
          reqform_id, user_id, type, status, start_of_use, end_of_use,
          equipment_request_tbl ( equipment_id, quantity_requested ),
          resource_request_tbl ( resource_id )
        `)
        .in('status', ['pending', 'ready_to_claim', 'borrowed', 'return_pending'])
        .gt('end_of_use', new Date().toISOString())
        .order('start_of_use', { ascending: true })
        .range(offset, offset + pageSize - 1);

      if (error) throw error;
      data.push(...(page || []));
      if (!page || page.length < pageSize) break;
    }

    const bookings = data.map((request) => ({
      ...request,
      equipment_ids: (request.equipment_request_tbl || []).map((item) => Number(item.equipment_id)).filter(Number.isFinite),
      resource_ids: (request.resource_request_tbl || []).map((item) => Number(item.resource_id)).filter(Number.isFinite),
    }));
    return res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    console.error('Error fetching active request schedules:', err.message);
    return res.status(500).json({ success: false, error: err.message || 'Failed to fetch reserved schedules.' });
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
        start_of_use,
        end_of_use,
        endorsing_professor,
        cancellation_reason,
        cancelled_at,
        rejection_reason,
        claimed_at,
        returned_at,
        return_requested_at,
        is_late,
        late_minutes,
        created_at,
        profiles!request_form_tbl_user_id_fkey (
          id,
          first_name,
          last_name,
          course,
          year,
          block,
          address
        ),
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

    const formattedData = (data || []).map((reqItem) => ({
      ...reqItem,
      address: reqItem.profiles?.address || null,
      course: reqItem.profiles?.course || null,
      year: reqItem.profiles?.year || null,
      block: reqItem.profiles?.block || null,
    }));

    return res.status(200).json({
      success: true,
      data: formattedData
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
      return res.status(400).json({ success: false, error: 'Request Form ID is required.' });
    }

    const userId = user_id || req.user?.id;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'User ID is required.' });
    }

    // Check existing request
    const { data: existing, error: findError } = await supabaseAdmin
      .from('request_form_tbl')
      .select('reqform_id, user_id, status')
      .eq('reqform_id', reqformId)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ success: false, error: 'Request not found.' });
    }

    if (existing.user_id !== userId) {
      return res.status(403).json({ success: false, error: 'You are not authorized to cancel this request.' });
    }

    if ((existing.status || '').toLowerCase() !== 'pending') {
      return res.status(400).json({ success: false, error: 'Only pending requests can be cancelled.' });
    }

    const trimmedReason = (cancellation_reason || '').trim() || 'Cancelled by the borrower.';
    const now = new Date().toISOString();

    const { data, error } = await supabaseAdmin
      .from('request_form_tbl')
      .update({
        status: 'cancelled',
        cancellation_reason: trimmedReason,
        cancelled_at: now,
        updated_at: now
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

export const requestReturnItem = async (req, res) => {
  try {
    const { reqformId } = req.params;
    const { user_id } = req.body || {};

    if (!reqformId) {
      return res.status(400).json({ success: false, error: 'Request Form ID is required.' });
    }
    const userId = user_id || req.user?.id;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'User ID is required.' });
    }

    // 1. Fetch the request row from public.request_form_tbl
    const { data: request, error: findError } = await supabaseAdmin
      .from('request_form_tbl')
      .select('reqform_id, user_id, status, end_of_use')
      .eq('reqform_id', reqformId)
      .single();

    if (findError || !request) {
      return res.status(404).json({ success: false, error: 'Request not found.' });
    }

    // Verify ownership
    if (request.user_id !== userId) {
      return res.status(403).json({ success: false, error: 'You are not authorized to return this request.' });
    }

    // Verify status === 'borrowed' (reject with 400 if not 'borrowed')
    if ((request.status || '').toLowerCase() !== 'borrowed') {
      return res.status(400).json({ success: false, error: "Only requests with status 'borrowed' can be returned." });
    }

    // 2. Freeze the Return Clock & Evaluate the 30-Minute Grace Period
    const now = new Date();
    const endOfUse = new Date(request.end_of_use);
    const diffMs = now.getTime() - endOfUse.getTime();
    const elapsedMinutes = Math.floor(diffMs / (1000 * 60));
    const GRACE_PERIOD_MINUTES = 30;

    // 0 to 30 mins elapsed = within grace period (no penalty)
    // 31 mins or more elapsed = late (penalty triggered)
    const isLate = elapsedMinutes > GRACE_PERIOD_MINUTES;
    const lateMinutes = isLate ? elapsedMinutes : 0;

    // 3. Update public.request_form_tbl
    const { data: updatedRequest, error: updateError } = await supabaseAdmin
      .from('request_form_tbl')
      .update({
        status: 'return_pending',
        return_requested_at: now.toISOString(),
        is_late: isLate,
        late_minutes: lateMinutes,
        updated_at: now.toISOString()
      })
      .eq('reqform_id', reqformId)
      .select()
      .single();

    if (updateError) throw updateError;

    // 4. Apply Automatic Penalty to public.profiles ONLY if isLate === true (31+ minutes elapsed)
    if (isLate) {
      const { data: profile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('warnings')
        .eq('id', userId)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching profile warnings:', profileError);
      }

      const currentWarnings = Number(profile?.warnings || 0);
      const newWarnings = currentWarnings + 1;

      const profileUpdate = {
        warnings: newWarnings,
        updated_at: now.toISOString()
      };

      if (newWarnings === 2) {
        profileUpdate.suspended_until = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      } else if (newWarnings >= 3) {
        profileUpdate.verification_status = 'suspended';
      }

      const { error: profileUpdateError } = await supabaseAdmin
        .from('profiles')
        .update(profileUpdate)
        .eq('id', userId);

      if (profileUpdateError) {
        console.error('Error updating user profile warnings and suspension:', profileUpdateError);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'return pending. please wait for the admin to verify it',
      data: updatedRequest,
      is_late: isLate,
      late_minutes: lateMinutes
    });
  } catch (err) {
    console.error('Error processing return request:', err.message);
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to process return request.'
    });
  }
};
