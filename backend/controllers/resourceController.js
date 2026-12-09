import { supabaseAdmin } from '../config/supabase.js';

/**
 * Generate sequential resource code: TH-{year}-{courseCode}-{sequence} or TH-{year}-{sequence}
 */
const generateNextResourceCode = async (year, course) => {
  const currentYear = year || new Date().getFullYear();
  const courseCode = course ? String(course).replace(/^BS/i, '').trim().toUpperCase() : '';
  const prefix = courseCode ? `TH-${currentYear}-${courseCode}-` : `TH-${currentYear}-`;

  try {
    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .select('resource_code')
      .like('resource_code', `${prefix}%`);

    if (error) throw error;

    let maxSeq = 0;
    for (const row of data || []) {
      const parts = String(row.resource_code || '').split('-');
      const lastPart = parts[parts.length - 1];
      const num = parseInt(lastPart, 10);
      if (!isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }

    return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
  } catch (err) {
    console.error('Error generating resource code, falling back to timestamp:', err.message);
    return `${prefix}${Date.now().toString().slice(-3)}`;
  }
};

/**
 * GET /api/resources
 * Retrieve all learning resources with active reservation schedules
 */
export const getResources = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .select('resource_id, resource_code, title, authors, year, course, category, abstract, is_available, created_at, updated_at')
      .order('resource_code', { ascending: true });

    if (error) throw error;

    // Attach active reservation schedules from request_form_tbl
    const now = new Date().toISOString();
    let activeBookings = null;
    const { data: b1, error: e1 } = await supabaseAdmin
      .from('request_form_tbl')
      .select(`
        reqform_id,
        user_id,
        type,
        status,
        start_of_use,
        end_of_use,
        resource_request_tbl ( resource_id ),
        equipment_request_tbl ( equipment_id, quantity_requested )
      `)
      .in('status', ['pending', 'ready_to_claim', 'borrowed', 'return_pending'])
      .gt('end_of_use', now)
      .order('start_of_use', { ascending: true });

    if (!e1 && b1) {
      activeBookings = b1;
    } else {
      const { data: b2 } = await supabaseAdmin
        .from('request_form_tbl')
        .select(`
          reqform_id,
          user_id,
          type,
          status,
          start_of_use,
          end_of_use,
          resource_request_tbl ( resource_id ),
          equipment_request_tbl ( equipment_id, quantity_requested )
        `)
        .in('status', ['pending', 'ready_to_claim', 'borrowed'])
        .gt('end_of_use', now)
        .order('start_of_use', { ascending: true });
      activeBookings = b2 || [];
    }

    const reservationsByResourceId = {};
    if (activeBookings) {
      for (const reqItem of activeBookings) {
        const links = Array.isArray(reqItem.resource_request_tbl)
          ? reqItem.resource_request_tbl
          : [reqItem.resource_request_tbl].filter(Boolean);
        for (const link of links) {
          const resId = Number(link?.resource_id);
          if (!isNaN(resId)) {
            if (!reservationsByResourceId[resId]) {
              reservationsByResourceId[resId] = [];
            }
            reservationsByResourceId[resId].push({
              reqform_id: reqItem.reqform_id,
              user_id: reqItem.user_id,
              status: reqItem.status,
              start_of_use: reqItem.start_of_use,
              end_of_use: reqItem.end_of_use,
            });
          }
        }
      }
    }

    const enrichedData = (data || []).map((resource) => ({
      ...resource,
      reservations: reservationsByResourceId[Number(resource.resource_id)] || [],
    }));

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(200).json({ success: true, data: enrichedData });
  } catch (err) {
    console.error('Failed to query learning resources:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/resources
 * Insert a new resource row
 */
export const createResource = async (req, res) => {
  try {
    const {
      title,
      authors = '',
      year,
      course = 'BSCS',
      category = 'General',
      abstract = '',
      is_available = true,
      resource_code,
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, error: 'Resource title is required.' });
    }

    const parsedYear = Number(year) || new Date().getFullYear();
    const finalResourceCode = resource_code && String(resource_code).trim()
      ? String(resource_code).trim()
      : await generateNextResourceCode(parsedYear, course);

    const newRecord = {
      resource_code: finalResourceCode,
      title: String(title).trim(),
      authors: String(authors).trim(),
      year: parsedYear,
      course: String(course).trim(),
      category: String(category).trim(),
      abstract: String(abstract).trim(),
      is_available: is_available !== false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .insert(newRecord)
      .select()
      .single();

    if (error) throw error;

    return res.status(201).json({
      success: true,
      message: 'Resource created successfully.',
      data: {
        ...data,
        id: data.resource_id,
        isAvailable: data.is_available,
      },
    });
  } catch (err) {
    console.error('Failed to create resource:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * PUT /api/resources/:id
 * Update title, authors, year, course, category, abstract, updated_at
 * Never modifies resource_code
 */
export const updateResource = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({ success: false, error: 'Valid resource ID is required.' });
    }

    const {
      title,
      authors,
      year,
      course,
      category,
      abstract,
      is_available,
      isAvailable,
    } = req.body || {};

    if (title !== undefined && !String(title).trim()) {
      return res.status(400).json({ success: false, error: 'Resource title cannot be empty.' });
    }

    const updateData = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) updateData.title = String(title).trim();
    if (authors !== undefined) updateData.authors = String(authors).trim();
    if (year !== undefined) updateData.year = Number(year) || undefined;
    if (course !== undefined) updateData.course = String(course).trim();
    if (category !== undefined) updateData.category = String(category).trim();
    if (abstract !== undefined) updateData.abstract = String(abstract).trim();
    if (is_available !== undefined) updateData.is_available = Boolean(is_available);
    else if (isAvailable !== undefined) updateData.is_available = Boolean(isAvailable);

    // Strictly ensure resource_code is NOT updated
    delete updateData.resource_code;
    delete updateData.resource_id;

    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .update(updateData)
      .eq('resource_id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ success: false, error: 'Resource not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Resource updated successfully.',
      data: {
        ...data,
        id: data.resource_id,
        isAvailable: data.is_available,
      },
    });
  } catch (err) {
    console.error('Failed to update resource:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * DELETE /api/resources/:id
 * Delete resource row from resource_list_tbl
 */
export const deleteResource = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({ success: false, error: 'Valid resource ID is required.' });
    }

    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .delete()
      .eq('resource_id', id)
      .select('resource_id');

    if (error) {
      if (error.code === '23503') {
        return res.status(409).json({
          success: false,
          code: 'CATALOG_IN_USE',
          error: 'This resource has request records and cannot be permanently deleted.',
        });
      }
      throw error;
    }

    if (!data || data.length === 0) {
      return res.status(404).json({ success: false, error: 'Resource not found.' });
    }

    return res.status(200).json({
      success: true,
      message: `Resource #${id} deleted successfully.`,
    });
  } catch (err) {
    console.error('Failed to delete resource:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};
