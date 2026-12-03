import { logError } from '../utils/securityLog.js';
import { supabaseAdmin } from '../config/supabase.js';
import { ARCHIVED, toUiStatus } from '../utils/statusMap.js';
import { MAX_ANALYTICS_ROWS } from '../utils/securityBounds.js';

const STATUS_LABELS = ['Pending', 'Ready-To-Claim', 'Borrowed', 'Return Pending', 'Returned', 'Cancelled', 'Approved', 'Rejected'];
const RANGE_DAYS = { '24h': 1, '3d': 3, '1w': 7, '1m': 30, all: null };
const DEMAND_STATUSES = new Set(['pending', 'ready_to_claim', 'borrowed', 'return_pending', 'returned']);

const parseFilters = (query = {}, defaultType = null, defaultRange = 'all') => {
  const type = String(query.type ?? defaultType ?? 'all').trim().toLowerCase();
  const range = String(query.range ?? defaultRange).trim().toLowerCase();
  if (!['all', 'equipment', 'resource'].includes(type)) throw new RangeError('Type must be equipment, resource or all.');
  if (!Object.hasOwn(RANGE_DAYS, range)) throw new RangeError('Invalid dashboard time range.');
  const days = RANGE_DAYS[range];
  return { type: type === 'all' ? null : type, range, days, since: days === null ? null : new Date(Date.now() - days * 86400000) };
};

const composeName = (profile) => [profile?.first_name, profile?.middle_name, profile?.last_name, profile?.ext_name]
  .filter((part) => part !== null && part !== undefined && String(part).trim() !== '').join(' ');

const inRange = (request, since) => !since || (request.created_at && new Date(request.created_at) >= since);

const createKpis = (requests) => {
  const counts = { total: requests.length, pending: 0, rtc: 0, borrowed: 0, returned: 0, cancelled: 0 };
  const keys = {
    pending: 'pending',
    ready_to_claim: 'rtc',
    borrowed: 'borrowed',
    return_pending: 'borrowed',
    returned: 'returned',
    cancelled: 'cancelled',
  };
  requests.forEach(({ status }) => {
    if (Object.hasOwn(keys, status)) counts[keys[status]] += 1;
  });
  return counts;
};

const createRequestReport = (requests) => {
  const counts = Object.fromEntries(STATUS_LABELS.map((label) => [label, 0]));
  requests.forEach(({ status }) => {
    const label = toUiStatus(status);
    counts[label] = (counts[label] || 0) + 1;
  });
  return Object.entries(counts).map(([status, count]) => ({ status, count }));
};

const fetchDashboardRequests = async (type) => {
  const requests = [];
  // Supabase caps response rows; page explicitly so analytics do not stop at the first 1,000 requests.
  for (let start = 0; ; start += 1000) {
    let query = supabaseAdmin.from('request_form_tbl').select(`
      reqform_id, type, status, created_at, user_id,
      equipment_request_tbl(equipment_id, quantity_requested, equipment_list_tbl(equipment_name, category)),
      resource_request_tbl(resource_id, resource_list_tbl(title, resource_code, category)),
      profiles!request_form_tbl_user_id_fkey(first_name, middle_name, last_name, ext_name)
    `);
    if (type) query = query.eq('type', type);
    const { data, error } = await query.order('reqform_id', { ascending: true }).range(start, start + 999);
    if (error) throw error;
    requests.push(...(data || []).filter((request) => request.status !== ARCHIVED));
    if (!data || data.length < 1000) return requests;
    if (requests.length >= MAX_ANALYTICS_ROWS) throw new RangeError('Dashboard result is too large. Narrow the report filters.');
  }
};

const requestItems = (request) => request.type === 'equipment'
  ? (request.equipment_request_tbl || []).map((link) => ({
    label: link.equipment_list_tbl?.equipment_name || 'Unknown Equipment',
    code: link.equipment_list_tbl?.category || 'Equipment',
    category: link.equipment_list_tbl?.category || 'Equipment',
    value: Number(link.quantity_requested || 0),
  }))
  : (request.resource_request_tbl || []).map((link) => ({
    label: link.resource_list_tbl?.title || 'Unknown Resource',
    code: link.resource_list_tbl?.resource_code || '',
    category: link.resource_list_tbl?.category || 'Resource',
    value: 1,
  }));

const reportError = (res, error, message) => {
  if (error instanceof RangeError) return res.status(400).json({ success: false, error: error.message });
  logError('adminDashboardController.failed', error);
  return res.status(500).json({ success: false, error: message });
};

export const getDashboardStats = async (req, res) => {
  try {
    const scope = parseFilters(req.query, null, '24h');
    const requests = await fetchDashboardRequests(null);
    const scoped = requests.filter((request) => !scope.type || request.type === scope.type);
    const typeCounts = { equipment: 0, resource: 0 };
    requests.forEach(({ type }) => { if (Object.hasOwn(typeCounts, type)) typeCounts[type] += 1; });
    return res.status(200).json({ success: true, data: {
      kpis: createKpis(scoped), requestReport: createRequestReport(scoped.filter((request) => inRange(request, scope.since))), typeCounts,
      range: scope.range, rangeDays: scope.days, rangeBasis: 'created_at', type: scope.type || 'all',
    } });
  } catch (error) {
    return reportError(res, error, 'Failed to load dashboard statistics.');
  }
};

// Keep the existing endpoint/array response while supporting the selected resource type as well.
export const getEquipmentUsage = async (req, res) => {
  try {
    const scope = parseFilters(req.query, 'equipment');
    const requests = await fetchDashboardRequests(scope.type);
    const counts = new Map();
    requests.filter((request) => DEMAND_STATUSES.has(request.status)).forEach((request) => {
      requestItems(request).forEach(({ label, code, category, value }) => {
        const current = counts.get(label) || { label, code: code || '', category: category || '', value: 0 };
        current.value += value;
        if (!current.code && code) current.code = code;
        if (!current.category && category) current.category = category;
        counts.set(label, current);
      });
    });
    const data = [...counts.values()]
      .filter(({ value }) => value > 0)
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return reportError(res, error, 'Failed to load item demand.');
  }
};

export const getRequestorsReport = async (req, res) => {
  const rawLimit = Number(req.query?.limit || 10);
  const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;
  try {
    const scope = parseFilters(req.query);
    const requests = await fetchDashboardRequests(scope.type);
    const requestors = new Map();
    requests.filter((request) => DEMAND_STATUSES.has(request.status)).forEach((request) => {
      const current = requestors.get(request.user_id) || {
        id: request.user_id, name: composeName(request.profiles) || 'Unknown Requestor', total: 0, items: new Map(),
      };
      current.total += 1;
      requestItems(request).forEach(({ label, category, value }) => {
        const key = `${category}: ${label}`;
        current.items.set(key, (current.items.get(key) || 0) + value);
      });
      requestors.set(request.user_id, current);
    });
    const data = [...requestors.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)).slice(0, limit)
      .map((person) => ({ ...person, items: [...person.items].map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label)) }));
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return reportError(res, error, 'Failed to load requestor report.');
  }
};
