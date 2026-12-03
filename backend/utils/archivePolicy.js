const ARCHIVABLE_STATUSES = new Set(['returned', 'cancelled', 'rejected']);

export const canArchiveStatus = (status) => ARCHIVABLE_STATUSES.has(status);
