import { logError } from '../utils/securityLog.js';
import { supabaseAdmin } from '../config/supabase.js';

export const requireAdmin = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice('Bearer '.length).trim()
      : '';

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Missing authorization token.',
      });
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error?.status >= 500 || error?.status === 429 || error?.name === 'AuthRetryableFetchError') {
      return res.status(503).json({ success: false, error: 'Authentication is temporarily unavailable. Please try again.' });
    }

    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired session.',
      });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, role, verification_status')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile || profile.role !== 'admin' || profile.verification_status !== 'verified') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required.',
      });
    }

    req.admin = { id: profile.id };
    return next();
  } catch (error) {
    logError('requireAdmin.failed');
    return res.status(500).json({
      success: false,
      error: 'Internal server error.',
    });
  }
};
