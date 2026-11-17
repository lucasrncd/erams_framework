import { supabaseAdmin } from '../config/supabase.js';

export const getResources = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('resource_list_tbl')
      .select('resource_id, resource_code, title, authors, year, course, category, abstract, is_available')
      .order('resource_code', { ascending: true });

    if (error) throw error;

    // Allow browsers/proxies to cache for 60 s; serve stale for up to 2 min while revalidating
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');

    return res.status(200).json({ success: true, data: data || [] });
  } catch (err) {
    console.error('Failed to query learning resources:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};
