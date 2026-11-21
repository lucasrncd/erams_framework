const ARCHIVABLE_STATUSES = new Set(['returned', 'cancelled']);

export const canArchiveStatus = (status) => ARCHIVABLE_STATUSES.has(status);
