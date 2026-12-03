export const ARCHIVED = 'archived';

const labels = {
  pending: 'Pending',
  ready_to_claim: 'Ready-To-Claim',
  borrowed: 'Borrowed',
  return_pending: 'Return Pending',
  returned: 'Returned',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
};

const statuses = Object.fromEntries(Object.entries(labels).map(([db, ui]) => [ui.toLowerCase(), db]));
statuses['ready to claim'] = 'ready_to_claim';
statuses['not processed'] = 'pending';

export const toDbStatus = (uiLabel) => {
  const key = String(uiLabel ?? '').trim().toLowerCase();
  return Object.hasOwn(statuses, key) ? statuses[key] : null;
};
export const toUiStatus = (dbValue) => Object.hasOwn(labels, dbValue) ? labels[dbValue] : (dbValue === ARCHIVED ? 'Archived' : dbValue);
