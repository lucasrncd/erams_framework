import { logError } from '../utils/securityLog.js';
import { supabaseAdmin } from '../config/supabase.js';

const trimString = (value) => String(value ?? '').trim();

export const updateEquipmentAvailability = async (req, res) => {
  const id = Number(req.params.equipment_id);
  const available = req.body?.available;
  if (!Number.isSafeInteger(id) || id < 1 || typeof available !== 'boolean') {
    return res.status(400).json({ success: false, error: 'A valid equipment ID and boolean available are required.' });
  }
  try {
    const { data: equipment, error: loadError } = await supabaseAdmin.from('equipment_list_tbl')
      .select('equipment_id, max_quantity').eq('equipment_id', id).maybeSingle();
    if (loadError) throw loadError;
    if (!equipment) return res.status(404).json({ success: false, error: 'Equipment model not found.' });
    const { data, error } = await supabaseAdmin.from('equipment_list_tbl')
      .update({ is_available: available, available_quantity: available ? equipment.max_quantity : 0, updated_at: new Date().toISOString() })
      .eq('equipment_id', id).select('equipment_id, max_quantity, available_quantity, is_available').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, error: 'Equipment model not found.' });
    return res.status(200).json({ success: true, data: { id: data.equipment_id, quantity: data.max_quantity, availableQuantity: data.available_quantity, available: data.is_available !== false && data.available_quantity > 0 } });
  } catch (error) {
    logError('adminCatalogController.failed');
    return res.status(500).json({ success: false, error: 'Failed to update equipment availability.' });
  }
};

export const updateResourceAvailability = async (req, res) => {
  const id = Number(req.params.resource_id);
  if (!Number.isSafeInteger(id) || id < 1 || typeof req.body?.isAvailable !== 'boolean') {
    return res.status(400).json({ success: false, error: 'A valid resource ID and boolean isAvailable are required.' });
  }
  try {
    const { data, error } = await supabaseAdmin.from('resource_list_tbl')
      .update({ is_available: req.body.isAvailable, updated_at: new Date().toISOString() })
      .eq('resource_id', id).select('*').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, error: 'Resource not found.' });
    return res.status(200).json({ success: true, data: mapResource(data) });
  } catch (error) {
    logError('adminCatalogController.failed');
    return res.status(500).json({ success: false, error: 'Failed to update resource availability.' });
  }
};

const requiredString = (value, field) => {
  const result = trimString(value);
  if (!result) throw new Error(`${field} is required.`);
  return result;
};

const parseYear = (value) => {
  const year = Number(value);
  return Number.isInteger(year) && year >= 2021 && year <= 2026 ? year : null;
};

const parseQuantity = (value) => {
  const quantity = Number(value);
  return Number.isInteger(quantity) && quantity >= 0 ? quantity : null;
};

const validateModels = (models) => {
  if (!Array.isArray(models) || models.length === 0) {
    throw new Error('At least one equipment model is required.');
  }

  return models.map((model) => {
    const quantity = parseQuantity(model?.quantity);
    if (quantity === null) throw new Error('Each model quantity must be an integer of 0 or greater.');

    return {
      id: Number.isSafeInteger(Number(model?.id)) && Number(model.id) > 0 ? Number(model.id) : null,
      modelCode: requiredString(model?.modelCode, 'Model code'),
      name: requiredString(model?.name, 'Model name'),
      specification: trimString(model?.specification),
      quantity,
    };
  });
};

const validateEquipmentPayload = (body) => ({
  name: requiredString(body?.name, 'Equipment name'),
  category: requiredString(body?.category, 'Equipment category'),
  description: trimString(body?.description),
  models: validateModels(body?.models),
});

const mapEquipmentGroup = (rows) => {
  const first = rows[0];
  const models = rows.map((row) => ({
    id: row.equipment_id,
    modelCode: row.model_code,
    name: row.model_name,
    specification: row.specification || '',
    quantity: row.max_quantity,
    availableQuantity: row.available_quantity,
    available: row.is_available !== false && row.available_quantity > 0,
  }));

  return {
    id: first.equipment_name,
    name: first.equipment_name,
    category: first.category || '',
    description: first.description || '',
    models,
  };
};

const buildEquipmentGroups = (rows) => {
  const groups = new Map();

  rows.forEach((row) => {
    const current = groups.get(row.equipment_name) || [];
    current.push(row);
    groups.set(row.equipment_name, current);
  });

  const data = [...groups.values()].map(mapEquipmentGroup);
  const totalModels = data.reduce((total, group) => total + group.models.length, 0);
  const totalUnits = data.reduce((total, group) => (
    total + group.models.reduce((groupTotal, model) => groupTotal + model.quantity, 0)
  ), 0);

  return { data, totalModels, totalUnits };
};

const validateResourcePayload = (body) => {
  const year = parseYear(body?.year);
  if (year === null) throw new Error('Year must be an integer from 2021 to 2026.');

  if (body?.isAvailable !== undefined && typeof body.isAvailable !== 'boolean') {
    throw new Error('isAvailable must be a boolean.');
  }
  return {
    ...(body?.isAvailable !== undefined ? { is_available: body.isAvailable } : {}),
    title: requiredString(body?.title, 'Title'),
    authors: trimString(body?.authors),
    year,
    course: trimString(body?.course),
    category: trimString(body?.category),
    abstract: trimString(body?.abstract),
  };
};

const mapResource = (resource) => ({
  ...resource,
  id: resource.resource_id,
  isAvailable: resource.is_available,
});

const nextResourceCode = async (year) => {
  const { data, error } = await supabaseAdmin
    .from('resource_list_tbl')
    .select('resource_code')
    .like('resource_code', `TH-${year}-%`);

  if (error) throw error;

  const largestSequence = (data || []).reduce((largest, row) => {
    const match = String(row.resource_code || '').match(new RegExp(`^TH-${year}-(\\d{3})$`));
    return match ? Math.max(largest, Number(match[1])) : largest;
  }, 0);

  return `TH-${year}-${String(largestSequence + 1).padStart(3, '0')}`;
};

export const listEquipmentCatalog = async (req, res) => {
  try {
    const search = trimString(req.query.search).toLowerCase();
    const category = trimString(req.query.category);
    let query = supabaseAdmin
      .from('equipment_list_tbl')
      .select('equipment_id, equipment_name, description, category, model_code, model_name, specification, max_quantity, available_quantity, is_available, created_at')
      .order('equipment_name', { ascending: true })
      .order('model_name', { ascending: true });

    if (category && category.toLowerCase() !== 'all') query = query.eq('category', category);

    const { data, error } = await query;
    if (error) throw error;

    const filtered = (data || []).filter((row) => !search || [
      row.equipment_name,
      row.description,
      row.category,
      row.model_code,
      row.model_name,
      row.specification,
    ].some((value) => String(value || '').toLowerCase().includes(search)));

    const matchingNames = new Set(filtered.map((row) => row.equipment_name));
    // Editing a search result must include its hidden models, or replacement would delete them.
    const result = buildEquipmentGroups((data || []).filter((row) => matchingNames.has(row.equipment_name)));
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    logError('adminCatalogController.failed');
    return res.status(500).json({ success: false, error: 'Failed to load equipment catalog.' });
  }
};

export const createEquipmentCatalog = async (req, res) => {
  try {
    const payload = validateEquipmentPayload(req.body);
    const rows = payload.models.map((model) => ({
      equipment_name: payload.name,
      category: payload.category,
      description: payload.description,
      model_code: model.modelCode,
      model_name: model.name,
      specification: model.specification,
      max_quantity: model.quantity,
      available_quantity: model.quantity,
      is_available: true,
    }));

    const { data, error } = await supabaseAdmin
      .from('equipment_list_tbl')
      .insert(rows)
      .select('equipment_id, equipment_name, description, category, model_code, model_name, specification, max_quantity, available_quantity, is_available, created_at');

    if (error) throw error;

    return res.status(201).json({ success: true, data: mapEquipmentGroup(data) });
  } catch (error) {
    const status = error.message.includes('required')
      || error.message.includes('quantity')
      || error.message.includes('model')
      ? 400
      : 500;
    logError('adminCatalogController.failed');
    return res.status(status).json({ success: false, error: status === 400 ? 'Invalid catalog fields or values.' : 'Failed to create equipment.' });
  }
};

export const replaceEquipmentCatalog = async (req, res) => {
  const oldName = trimString(req.query.oldName || req.query.name);

  try {
    if (!oldName) {
      return res.status(400).json({ success: false, error: 'The name or oldName query parameter is required.' });
    }

    const payload = validateEquipmentPayload(req.body);
    const { data: existing, error: loadError } = await supabaseAdmin
      .from('equipment_list_tbl').select('*').eq('equipment_name', oldName);
    if (loadError) throw loadError;
    if (!existing?.length) return res.status(404).json({ success: false, error: 'Equipment group not found.' });
    const ids = new Set();
    const codes = new Set();
    for (const model of payload.models) {
      const previous = model.id
        ? existing.find((row) => row.equipment_id === model.id)
        : existing.find((row) => row.model_code === model.modelCode);
      if ((model.id && !previous) || (previous && ids.has(previous.equipment_id)) || codes.has(model.modelCode)) {
        return res.status(400).json({ success: false, error: 'Each model must have a unique code and belong to this equipment group.' });
      }
      model.id = previous?.equipment_id ?? null;
      if (model.id) ids.add(model.id);
      codes.add(model.modelCode);
    }

    // Try RPC first if available, otherwise fallback to direct table mutation
    let saved = null;
    const { data: rpcSaved, error: rpcError } = await supabaseAdmin.rpc('replace_equipment_group_v2', {
      p_old_name: oldName, p_name: payload.name, p_category: payload.category,
      p_description: payload.description, p_models: payload.models,
    });

    if (rpcError && !['PGRST202', '42883'].includes(rpcError.code)) {
      if (['23503', '23505', '22023'].includes(rpcError.code)) {
        return res.status(409).json({ success: false, error: 'Equipment changes conflict with existing models or request history. No changes were saved.' });
      }
      throw rpcError;
    }

    if (rpcSaved && rpcSaved.length > 0) {
      saved = rpcSaved;
    } else {
      // Direct table mutation fallback
      const idsToDelete = existing.map((r) => r.equipment_id).filter((id) => !ids.has(id));
      if (idsToDelete.length > 0) {
        const { error: delErr } = await supabaseAdmin.from('equipment_list_tbl').delete().in('equipment_id', idsToDelete);
        if (delErr) {
          if (delErr.code === '23503') {
            return res.status(409).json({ success: false, error: 'One or more removed models have request history and cannot be deleted.' });
          }
          throw delErr;
        }
      }

      for (const model of payload.models) {
        if (model.id) {
          const { error: upErr } = await supabaseAdmin.from('equipment_list_tbl').update({
            equipment_name: payload.name,
            category: payload.category,
            description: payload.description,
            model_code: model.modelCode,
            model_name: model.name,
            specification: model.specification,
            max_quantity: model.quantity,
            available_quantity: model.quantity,
            updated_at: new Date().toISOString(),
          }).eq('equipment_id', model.id);
          if (upErr) throw upErr;
        } else {
          const { error: insErr } = await supabaseAdmin.from('equipment_list_tbl').insert({
            equipment_name: payload.name,
            category: payload.category,
            description: payload.description,
            model_code: model.modelCode,
            model_name: model.name,
            specification: model.specification,
            max_quantity: model.quantity,
            available_quantity: model.quantity,
            is_available: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
          if (insErr) throw insErr;
        }
      }

      const { data: refreshed, error: refErr } = await supabaseAdmin.from('equipment_list_tbl').select('*').eq('equipment_name', payload.name);
      if (refErr) throw refErr;
      saved = refreshed;
    }
    if (!saved?.length) return res.status(404).json({ success: false, error: 'Equipment group not found.' });

    return res.status(200).json({ success: true, data: mapEquipmentGroup(saved) });
  } catch (error) {
    const status = error.message.includes('required') || error.message.includes('quantity')
      ? 400
      : 500;
    logError('adminCatalogController.failed');
    return res.status(status).json({ success: false, error: status === 400 ? 'Invalid catalog fields or values.' : 'Failed to update equipment.' });
  }
};

export const deleteEquipmentCatalog = async (req, res) => {
  const name = trimString(req.query.name);

  try {
    if (!name) return res.status(400).json({ success: false, error: 'The name query parameter is required.' });

    const { data, error } = await supabaseAdmin
      .from('equipment_list_tbl')
      .delete()
      .eq('equipment_name', name)
      .select('equipment_id');

    if (error) throw error;
    if (!data || data.length === 0) return res.status(404).json({ success: false, error: 'Equipment group not found.' });

    return res.status(200).json({ success: true, message: `Equipment '${name}' deleted.` });
  } catch (error) {
    logError('adminCatalogController.failed');
    if (error.code === '23503') {
      return res.status(409).json({ success: false, code: 'CATALOG_IN_USE', error: 'This equipment has request records and cannot be permanently deleted. Set its models to unavailable to stop new requests while preserving history.' });
    }
    return res.status(500).json({ success: false, error: 'Failed to delete equipment.' });
  }
};

export const deleteEquipmentModel = async (req, res) => {
  const id = Number(req.params.equipment_id);
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ success: false, error: 'Equipment model ID must be a positive integer.' });
  try {
    const { data, error } = await supabaseAdmin.from('equipment_list_tbl')
      .delete().eq('equipment_id', id).select('equipment_id').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, error: 'Equipment model not found.' });
    return res.status(200).json({ success: true, message: 'Equipment model removed.' });
  } catch (error) {
    if (error.code === '23503') {
      return res.status(409).json({ success: false, code: 'CATALOG_IN_USE', error: 'This model has request records and cannot be permanently deleted. Set it to unavailable to preserve request history.' });
    }
    logError('adminCatalogController.failed');
    return res.status(500).json({ success: false, error: 'Failed to remove equipment model.' });
  }
};

export const listResourceCatalog = async (req, res) => {
  try {
    const search = trimString(req.query.search).toLowerCase();
    const course = trimString(req.query.course);
    const category = trimString(req.query.category);
    const year = trimString(req.query.year);
    const sort = trimString(req.query.sort).toLowerCase();
    let query = supabaseAdmin
      .from('resource_list_tbl')
      .select('resource_id, resource_code, title, authors, year, course, category, abstract, is_available, created_at');

    if (course && course.toLowerCase() !== 'all courses') query = query.eq('course', course);
    if (category && category.toLowerCase() !== 'all categories') query = query.eq('category', category);
    if (year && !year.toLowerCase().startsWith('all')) {
      const parsedYear = parseYear(year);
      if (parsedYear === null) return res.status(400).json({ success: false, error: 'Invalid year filter.' });
      query = query.eq('year', parsedYear);
    }

    const { data, error } = await query;
    if (error) throw error;

    const filtered = (data || []).filter((row) => !search || [
      row.title,
      row.authors,
      row.resource_code,
    ].some((value) => String(value || '').toLowerCase().includes(search)));

    filtered.sort((a, b) => {
      if (sort === 'title: z to a') {
        return String(b.title || '').localeCompare(String(a.title || ''));
      }
      if (sort === 'newest first') {
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      }
      if (sort === 'oldest first') {
        return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      }
      return String(a.title || '').localeCompare(String(b.title || ''));
    });

    return res.status(200).json({
      success: true,
      data: filtered.map(mapResource),
    });
  } catch (error) {
    logError('adminCatalogController.failed');
    return res.status(500).json({ success: false, error: 'Failed to load resource catalog.' });
  }
};

export const createResourceCatalog = async (req, res) => {
  try {
    const payload = validateResourcePayload(req.body);
    const resourceCode = await nextResourceCode(payload.year);
    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .insert({ ...payload, resource_code: resourceCode })
      .select('resource_id, resource_code, title, authors, year, course, category, abstract, is_available, created_at')
      .single();

    if (error) throw error;

    return res.status(201).json({ success: true, data: mapResource(data) });
  } catch (error) {
    const status = error.message.includes('required') || error.message.includes('Year') || error.message.includes('boolean')
      ? 400
      : 500;
    logError('adminCatalogController.failed');
    return res.status(status).json({ success: false, error: status === 400 ? 'Invalid catalog fields or values.' : 'Failed to create resource.' });
  }
};

export const updateResourceCatalog = async (req, res) => {
  const resourceId = Number(req.params.resource_id);

  try {
    if (!Number.isInteger(resourceId) || resourceId < 1) {
      return res.status(400).json({ success: false, error: 'Resource ID must be a positive integer.' });
    }

    const payload = validateResourcePayload(req.body);
    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .update(payload)
      .eq('resource_id', resourceId)
      .select('resource_id, resource_code, title, authors, year, course, category, abstract, is_available, created_at')
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, error: 'Resource not found.' });

    return res.status(200).json({ success: true, data: mapResource(data) });
  } catch (error) {
    const status = error.message.includes('required') || error.message.includes('Year') || error.message.includes('boolean')
      ? 400
      : 500;
    logError('adminCatalogController.failed');
    return res.status(status).json({ success: false, error: status === 400 ? 'Invalid catalog fields or values.' : 'Failed to update resource.' });
  }
};

export const deleteResourceCatalog = async (req, res) => {
  const resourceId = Number(req.params.resource_id);

  try {
    if (!Number.isInteger(resourceId) || resourceId < 1) {
      return res.status(400).json({ success: false, error: 'Resource ID must be a positive integer.' });
    }

    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .delete()
      .eq('resource_id', resourceId)
      .select('resource_id');

    if (error) throw error;
    if (!data || data.length === 0) return res.status(404).json({ success: false, error: 'Resource not found.' });

    return res.status(200).json({ success: true, message: `Resource #${resourceId} deleted.` });
  } catch (error) {
    logError('adminCatalogController.failed');
    if (error.code === '23503') {
      return res.status(409).json({ success: false, code: 'CATALOG_IN_USE', error: 'This resource has request records and cannot be permanently deleted. Set it to unavailable to stop new requests while preserving history.' });
    }
    return res.status(500).json({ success: false, error: 'Failed to delete resource.' });
  }
};
