import { recordAdminAudit } from '../utils/adminAudit.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const adminAuditMiddleware = (req, res, next) => {
  if (!MUTATING_METHODS.has(req.method)) return next();
  const sendJson = res.json.bind(res);
  res.json = body => {
    const segments = req.path.split('/').filter(Boolean);
    const targetId = segments.at(-1) && !['approve', 'reject', 'progress', 'archive', 'restore', 'availability'].includes(segments.at(-1))
      ? segments.at(-1)
      : segments.at(-2) || null;
    const action = `${req.method.toLowerCase()}:${segments.slice(0, 3).join('.') || 'admin'}`;
    void recordAdminAudit({
      actorId: req.admin?.id,
      action,
      targetType: segments[1] || 'admin',
      targetId,
      outcome: res.statusCode >= 400 ? 'denied' : 'success',
      metadata: { source: 'express-admin' },
    });
    return sendJson(body);
  };
  next();
};
