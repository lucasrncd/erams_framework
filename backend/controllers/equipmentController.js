import { supabaseAdmin } from '../config/supabase.js';

export const getEquipments = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('equipment_list_tbl')
      .select('equipment_id, equipment_name, description, category, model_code, model_name, specification, max_quantity, available_quantity, is_available')
      .order('equipment_id', { ascending: true });

    if (error) throw error;
    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('Failed to query equipment:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};
