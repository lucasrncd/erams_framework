import { SESSION_EXPIRED_MESSAGE } from '../../services/api';

const STATUS_DISPLAY_ORDER = [
  'Pending',
  'Approved',
  'Ready-To-Claim',
  'Claimed',
  'Borrowed',
  'Return Pending',
  'Returned',
  'Rejected',
  'Cancelled',
];

const DEFAULT_STATUS_KEYS = [
  'Pending',
  'Ready-To-Claim',
  'Borrowed',
  'Return Pending',
  'Returned',
  'Cancelled',
];

/**
 * Formats a numeric or string request ID into REQ-0001 ticket format.
 */
export function formatTicketId(row) {
  const raw = row?.reqform_id ?? row?.id;
  if (raw === null || raw === undefined || raw === '') return '—';
  const str = String(raw).trim();
  if (str.toUpperCase().startsWith('REQ-')) return str.toUpperCase();
  const num = Number(str);
  if (Number.isFinite(num) && num > 0) {
    return `REQ-${String(num).padStart(4, '0')}`;
  }
  return `#${str}`;
}

/**
 * Extracts FirstName + LastName from profile data, falling back to fullName.
 */
export function getRequestorShortName(row) {
  const first = String(row?.profile?.first_name || '').trim();
  const last = String(row?.profile?.last_name || '').trim();
  const combined = [first, last].filter(Boolean).join(' ');
  if (combined) return combined;
  return String(row?.fullName || '').trim() || 'Unknown Requestor';
}

/**
 * Extracts complete name (First + Middle + Last + Ext) for modal inspection.
 */
export function getRequestorFullName(row) {
  const p = row?.profile;
  if (p) {
    const parts = [p.first_name, p.middle_name, p.last_name, p.ext_name]
      .map((v) => String(v || '').trim())
      .filter(Boolean);
    if (parts.length > 0) return parts.join(' ');
  }
  return String(row?.fullName || '').trim() || 'Unknown Requestor';
}

/**
 * Returns muted secondary line (ID number and section/department) for table display.
 */
export function getRequestorSubline(row) {
  const idNo = row?.idNo || row?.employeeNo || row?.profile?.id_number || '';
  const group = row?.section || row?.profile?.department || '';
  return [idNo, group].map((v) => String(v || '').trim()).filter(Boolean).join(' · ');
}

/**
 * Produces primary and secondary item summary lines for Resource or Equipment rows.
 */
export function getRequestItemSummary(row, fallbackType = 'resource') {
  const type = (row?.type || fallbackType || 'resource').toLowerCase();

  if (type === 'equipment') {
    const items = Array.isArray(row?.equipmentItems) ? row.equipmentItems : [];
    if (items.length > 0) {
      const primary = items
        .map((item) => {
          const name = item.equipment_name || 'Equipment';
          const qty = Number(item.quantity_requested || 1);
          return `${name} (x${qty})`;
        })
        .join(', ');
      const secondary = items
        .map((item) => [item.model_name, item.model_code].filter(Boolean).join(' · '))
        .filter(Boolean)
        .join(' | ');
      return { primary, secondary };
    }
    return {
      primary: row?.equipment || row?.item || '—',
      secondary: '',
    };
  }

  const resItems = Array.isArray(row?.resourceItems) ? row.resourceItems : [];
  if (resItems.length > 0) {
    const primary = resItems.map((r) => r.title).filter(Boolean).join(', ') || row?.item || '—';
    const secondary = resItems.map((r) => r.resource_code).filter(Boolean).join(', ');
    return { primary, secondary };
  }

  return {
    primary: row?.item || row?.title || '—',
    secondary: row?.resourceCode || '',
  };
}

/**
 * Builds ordered folder tabs with exact counts derived from the backend counts response.
 */
export function buildStatusFolderTabs(counts = {}, fallbackTotal = 0) {
  const statusKeys = Object.keys(counts || {}).filter((key) => key !== 'all');
  const keysToRender = statusKeys.length > 0 ? statusKeys : DEFAULT_STATUS_KEYS;

  const sortedKeys = [...keysToRender].sort((a, b) => {
    const idxA = STATUS_DISPLAY_ORDER.indexOf(a);
    const idxB = STATUS_DISPLAY_ORDER.indexOf(b);
    if (idxA === -1 && idxB === -1) return a.localeCompare(b);
    if (idxA === -1) return 1;
    if (idxB === -1) return -1;
    return idxA - idxB;
  });

  const allCount =
    typeof counts?.all === 'number'
      ? counts.all
      : sortedKeys.reduce((sum, key) => sum + Number(counts?.[key] || 0), 0) || fallbackTotal;

  return [
    { value: 'All Request', label: 'All', count: allCount },
    ...sortedKeys.map((statusKey) => ({
      value: statusKey,
      label: statusKey,
      count: Number(counts?.[statusKey] || 0),
    })),
  ];
}

/**
 * Determines whether a fetch failure should display the Backend Offline Indicator.
 */
export function isBackendConnectionError(error) {
  if (!error) return true;
  if (error.message === SESSION_EXPIRED_MESSAGE) return false;
  if (error.status === 401 || error.status === 403) return false;
  return true;
}

/**
 * Standard 7-column skeleton configuration matching Resources, Equipments, and Archived tables.
 */
export const REQUEST_TABLE_SKELETON_COLUMNS = [
  { key: 'id', headerWidth: 'w-10', thClass: 'w-28', variant: 'code' },
  { key: 'requestor', headerWidth: 'w-28', thClass: 'min-w-[180px]', variant: 'twoLine' },
  { key: 'item', headerWidth: 'w-24', thClass: 'min-w-[220px]', variant: 'twoLine' },
  { key: 'start', headerWidth: 'w-24', thClass: 'w-36', variant: 'dateTime' },
  { key: 'end', headerWidth: 'w-20', thClass: 'w-36', variant: 'dateTime' },
  { key: 'status', headerWidth: 'w-16', align: 'center', thClass: 'w-32', variant: 'badge' },
  { key: 'action', headerWidth: 'w-16', align: 'center', thClass: 'w-44', variant: 'actions' },
];
