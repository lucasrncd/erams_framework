import { supabaseAdmin } from '../config/supabase.js';
import { logError } from './securityLog.js';

const allowedMetadata = new Set(['from', 'to', 'status', 'reason', 'source']);

const cleanMetadata = (metadata = {}) => Object.fromEntries(
  Object.entries(metadata)
    .filter(([key, value]) => allowedMetadata.has(key) && (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'))
    .map(([key, value]) => [key, typeof value === 'string' ? value.slice(0, 500) : value]),
);

export async function recordAdminAudit({ actorId, action, targetType, targetId, outcome, metadata }) {
  try {
    const { error } = await supabaseAdmin.from('admin_audit_log').insert({
      actor_id: actorId ? String(actorId).slice(0, 128) : null,
      action: String(action).slice(0, 120),
      target_type: String(targetType).slice(0, 80),
      target_id: targetId === undefined || targetId === null ? null : String(targetId).slice(0, 128),
      outcome: String(outcome).slice(0, 32),
      metadata: cleanMetadata(metadata),
    });
    if (error) logError('adminAudit.failed', error);
  } catch (error) {
    logError('adminAudit.failed', error);
  }
}
