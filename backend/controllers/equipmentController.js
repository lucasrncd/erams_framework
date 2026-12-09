import { supabaseAdmin } from '../config/supabase.js';

/**
 * Helper to normalize string
 */
const trimString = (val) => String(val ?? '').trim();

/**
 * GET /api/equipments
 * Retrieve all equipment records with active reservation schedules
 */
export const getEquipments = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('equipment_list_tbl')
      .select('equipment_id, equipment_name, description, category, model_code, model_name, specification, max_quantity, available_quantity, is_available, created_at, updated_at')
      .order('equipment_id', { ascending: true });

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

    const reservationsByEquipmentId = {};
    if (activeBookings) {
      for (const reqItem of activeBookings) {
        const links = Array.isArray(reqItem.equipment_request_tbl)
          ? reqItem.equipment_request_tbl
          : [reqItem.equipment_request_tbl].filter(Boolean);
        for (const link of links) {
          const eqId = Number(link?.equipment_id);
          if (!isNaN(eqId)) {
            if (!reservationsByEquipmentId[eqId]) {
              reservationsByEquipmentId[eqId] = [];
            }
            reservationsByEquipmentId[eqId].push({
              reqform_id: reqItem.reqform_id,
              user_id: reqItem.user_id,
              status: reqItem.status,
              quantity_requested: link.quantity_requested,
              start_of_use: reqItem.start_of_use,
              end_of_use: reqItem.end_of_use,
            });
          }
        }
      }
    }

    const enrichedData = (data || []).map((equipment) => ({
      ...equipment,
      reservations: reservationsByEquipmentId[Number(equipment.equipment_id)] || [],
    }));

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(200).json({ success: true, data: enrichedData });
  } catch (err) {
    console.error('Failed to query equipment:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/equipments
 * Insert new equipment model row(s) into equipment_list_tbl
 */
export const createEquipment = async (req, res) => {
  try {
    const {
      name,
      equipment_name,
      category = 'Audio / Visual',
      description = '',
      models,
      model_code,
      model_name,
      specification = '',
      quantity,
      max_quantity,
    } = req.body || {};

    const finalName = trimString(name || equipment_name);
    if (!finalName) {
      return res.status(400).json({ success: false, error: 'Equipment name is required.' });
    }

    const finalCategory = trimString(category) || 'Audio / Visual';
    const finalDescription = trimString(description);

    let rowsToInsert = [];

    if (Array.isArray(models) && models.length > 0) {
      rowsToInsert = models.map((m) => {
        const qty = Math.max(0, Number(m.quantity ?? m.max_quantity ?? 1));
        return {
          equipment_name: finalName,
          category: finalCategory,
          description: finalDescription,
          model_code: trimString(m.modelCode || m.model_code),
          model_name: trimString(m.name || m.model_name || m.modelCode || 'Standard Model'),
          specification: trimString(m.specification || m.specs),
          max_quantity: qty,
          available_quantity: qty,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      });
    } else {
      // Single model insertion fallback
      const qty = Math.max(0, Number(quantity ?? max_quantity ?? 1));
      rowsToInsert = [
        {
          equipment_name: finalName,
          category: finalCategory,
          description: finalDescription,
          model_code: trimString(model_code),
          model_name: trimString(model_name || model_code || 'Standard Model'),
          specification: trimString(specification),
          max_quantity: qty,
          available_quantity: qty,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];
    }

    const { data, error } = await supabaseAdmin
      .from('equipment_list_tbl')
      .insert(rowsToInsert)
      .select();

    if (error) throw error;

    return res.status(201).json({
      success: true,
      message: 'Equipment created successfully.',
      data,
    });
  } catch (err) {
    console.error('Failed to create equipment:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * PUT /api/equipments/group
 * Update shared parent details (equipment_name, category, description),
 * update existing models by equipment_id, insert newly added models,
 * and delete removed models from equipment_list_tbl.
 */
export const updateEquipmentGroup = async (req, res) => {
  try {
    const {
      oldName,
      old_name,
      name,
      equipment_name,
      category,
      description,
      models,
    } = req.body || {};

    // Determine target group name from query, params, or body
    const targetName = trimString(
      req.params.equipmentName ||
      req.query.oldName ||
      req.query.name ||
      oldName ||
      old_name ||
      name ||
      equipment_name
    );

    if (!targetName) {
      return res.status(400).json({
        success: false,
        error: 'Target equipment name (or oldName) is required.',
      });
    }

    const updatedName = trimString(name || equipment_name || targetName);
    const updatedCategory = trimString(category) || 'Audio / Visual';
    const updatedDescription = trimString(description);

    // 1. Fetch current models in DB for this equipment
    const { data: existingRows, error: fetchError } = await supabaseAdmin
      .from('equipment_list_tbl')
      .select('*')
      .eq('equipment_name', targetName);

    if (fetchError) throw fetchError;

    if (!existingRows || existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: `Equipment '${targetName}' not found.`,
      });
    }

    const existingIds = new Set(existingRows.map((r) => r.equipment_id));

    // 2. Identify models to keep/update, models to insert, and models to delete
    const submittedModels = Array.isArray(models) ? models : [];
    const submittedExistingIds = new Set();
    const modelsToInsert = [];
    const modelsToUpdate = [];

    for (const m of submittedModels) {
      const rawId = m.equipment_id ?? m.id;
      const numId = Number(rawId);
      const isExisting = Number.isSafeInteger(numId) && existingIds.has(numId);

      const qty = Math.max(0, Number(m.quantity ?? m.max_quantity ?? 1));

      if (isExisting) {
        submittedExistingIds.add(numId);
        modelsToUpdate.push({
          equipment_id: numId,
          equipment_name: updatedName,
          category: updatedCategory,
          description: updatedDescription,
          model_code: trimString(m.modelCode || m.model_code),
          model_name: trimString(m.name || m.model_name || m.modelCode || 'Standard Model'),
          specification: trimString(m.specification || m.specs),
          max_quantity: qty,
          available_quantity: qty, // Keep in sync with quantity
          updated_at: new Date().toISOString(),
        });
      } else {
        // New model to insert
        modelsToInsert.push({
          equipment_name: updatedName,
          category: updatedCategory,
          description: updatedDescription,
          model_code: trimString(m.modelCode || m.model_code),
          model_name: trimString(m.name || m.model_name || m.modelCode || 'Standard Model'),
          specification: trimString(m.specification || m.specs),
          max_quantity: qty,
          available_quantity: qty,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
    }

    // 3. Delete models that were removed from the group
    const idsToDelete = [...existingIds].filter((id) => !submittedExistingIds.has(id));
    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabaseAdmin
        .from('equipment_list_tbl')
        .delete()
        .in('equipment_id', idsToDelete);

      if (deleteError) {
        if (deleteError.code === '23503') {
          return res.status(409).json({
            success: false,
            code: 'CATALOG_IN_USE',
            error: 'One or more removed models have request history and cannot be deleted.',
          });
        }
        throw deleteError;
      }
    }

    // 4. Update each existing model
    for (const modelUpdate of modelsToUpdate) {
      const { equipment_id, ...fields } = modelUpdate;
      const { error: updateError } = await supabaseAdmin
        .from('equipment_list_tbl')
        .update(fields)
        .eq('equipment_id', equipment_id);

      if (updateError) throw updateError;
    }

    // 5. Insert newly added models
    if (modelsToInsert.length > 0) {
      const { error: insertError } = await supabaseAdmin
        .from('equipment_list_tbl')
        .insert(modelsToInsert);

      if (insertError) throw insertError;
    }

    // 6. Fetch full updated equipment records to return
    const { data: finalRows, error: finalFetchError } = await supabaseAdmin
      .from('equipment_list_tbl')
      .select('*')
      .eq('equipment_name', updatedName)
      .order('equipment_id', { ascending: true });

    if (finalFetchError) throw finalFetchError;

    return res.status(200).json({
      success: true,
      message: 'Equipment group updated successfully.',
      data: finalRows,
    });
  } catch (err) {
    console.error('Failed to update equipment group:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * DELETE /api/equipments/group/:equipmentName
 * Delete all model rows belonging to that equipment group
 */
export const deleteEquipmentGroup = async (req, res) => {
  try {
    const targetName = trimString(
      req.params.equipmentName ||
      req.query.name ||
      req.query.equipmentName ||
      req.body?.name ||
      req.body?.equipment_name
    );

    if (!targetName) {
      return res.status(400).json({
        success: false,
        error: 'Equipment name is required for group deletion.',
      });
    }

    const { data, error } = await supabaseAdmin
      .from('equipment_list_tbl')
      .delete()
      .eq('equipment_name', targetName)
      .select('equipment_id');

    if (error) {
      if (error.code === '23503') {
        return res.status(409).json({
          success: false,
          code: 'CATALOG_IN_USE',
          error: `Equipment '${targetName}' has request records and cannot be permanently deleted.`,
        });
      }
      throw error;
    }

    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        error: `Equipment '${targetName}' not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Equipment '${targetName}' and its models deleted successfully.`,
    });
  } catch (err) {
    console.error('Failed to delete equipment group:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * DELETE /api/equipments/model/:id or /api/equipments/:id
 * Delete a single model row from equipment_list_tbl
 */
export const deleteEquipmentModel = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({ success: false, error: 'Valid equipment model ID is required.' });
    }

    const { data, error } = await supabaseAdmin
      .from('equipment_list_tbl')
      .delete()
      .eq('equipment_id', id)
      .select('equipment_id')
      .maybeSingle();

    if (error) {
      if (error.code === '23503') {
        return res.status(409).json({
          success: false,
          code: 'CATALOG_IN_USE',
          error: 'This model has request records and cannot be permanently deleted.',
        });
      }
      throw error;
    }

    if (!data) {
      return res.status(404).json({ success: false, error: 'Equipment model not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Equipment model removed successfully.',
    });
  } catch (err) {
    console.error('Failed to delete equipment model:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};
