import { supabaseAdmin } from '../config/supabase.js';

export const getResources = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .select('*')
      .order('resource_code', { ascending: true });

    if (error) throw error;
    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('Failed to query learning resources:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};
