import { logError } from '../utils/securityLog.js';
import { supabaseAdmin } from '../config/supabase.js';

import { ARCHIVED, toDbStatus, toUiStatus } from '../utils/statusMap.js';
import { MAX_ADMIN_LIST_ROWS } from '../utils/securityBounds.js';

const composeName = (profile) => [
  profile?.first_name,
  profile?.middle_name,
  profile?.last_name,
  profile?.ext_name,
].filter((part) => part !== null && part !== undefined && String(part).trim() !== '').join(' ');

const composeSection = (request) => [
  request.course,
  request.year,
  request.block,
].filter((part) => part !== null && part !== undefined && String(part).trim() !== '')
  .map((part) => String(part).trim())
  .join(' ');

const containsSearchTerm = (request, type, search) => {
  if (!search) return true;

  const profile = request.profiles;
  const linkedItems = type === 'equipment'
    ? (request.equipment_request_tbl || []).flatMap((link) => [
      link.equipment_list_tbl?.equipment_name,
      link.equipment_list_tbl?.model_name,
    ])
    : (request.resource_request_tbl || []).map((link) => (
      link.resource_list_tbl?.title
    ));
  const searchableValues = [
    composeName(profile),
    profile?.email,
    profile?.id_number,
    request.purpose,
    request.location,
    request.address,
    ...linkedItems,
  ];

  return searchableValues.some((value) => (
    value !== null
    && value !== undefined
    && String(value).toLowerCase().includes(search)
  ));
};

const containsArchivedSearchTerm = (request, type, search) => {
  if (!search) return true;

  const profile = request.profiles;
  const linkedItems = type === 'equipment'
    ? (request.equipment_request_tbl || []).flatMap((link) => [
      link.equipment_list_tbl?.equipment_name,
      link.equipment_list_tbl?.model_name,
    ])
    : (request.resource_request_tbl || []).map((link) => (
      link.resource_list_tbl?.title
    ));

  return [
    composeName(profile),
    profile?.email,
    profile?.id_number,
    ...linkedItems,
  ].some((value) => (
    value !== null
    && value !== undefined
    && String(value).toLowerCase().includes(search)
  ));
};

const mapRequest = (request, type) => {
  const profile = request.profiles;
  const progress = toUiStatus(request.status);
  const base = {
    id: request.reqform_id,
    reqform_id: request.reqform_id,
    fullName: composeName(profile),
    email: profile?.email || '',
    idNo: profile?.id_number || '',
    purpose: request.purpose || '',
    section: composeSection(request),
    startOfUse: request.start_of_use,
    endOfUse: request.end_of_use,
    progress,
    cancelReason: request.cancellation_reason || null,
    cancelDate: request.cancelled_at || null,
    rejectionReason: request.rejection_reason || null,
  };

  if (type === 'equipment') {
    const equipment = (request.equipment_request_tbl || [])
      .map((link) => link.equipment_list_tbl?.equipment_name
        ? `${link.equipment_list_tbl.equipment_name} (x${link.quantity_requested})`
        : null)
      .filter(Boolean)
      .join(', ');

    return {
      ...base,
      subject: request.subject || '',
      location: request.location || '',
      equipment,
      timeOfUse: request.start_of_use,
    };
  }

  const item = (request.resource_request_tbl || [])
    .map((link) => link.resource_list_tbl?.title)
    .filter(Boolean)
    .join(', ');

  return {
    ...base,
    address: request.address || '',
    item,
  };
};

const mapArchivedRequest = (request, type) => {
  const mapped = mapRequest(request, type);

  return type === 'equipment'
    ? {
      ...mapped,
      employeeNo: mapped.idNo,
      room: mapped.location,
      expectedReturn: mapped.endOfUse,
      timeOfUse: mapped.startOfUse,
    }
    : {
      ...mapped,
      employeeNo: mapped.idNo,
      expectedReturn: mapped.endOfUse,
    };
};

const fetchRequests = async (type, archived = false, status = null) => {
  const childTable = type === 'equipment'
    ? 'equipment_request_tbl(quantity_requested, equipment_list_tbl(equipment_name, model_name))'
    : 'resource_request_tbl(resource_list_tbl(title))';

  let query = supabaseAdmin
    .from('request_form_tbl')
    .select(`
      reqform_id,
      type,
      status,
      purpose,
      subject,
      location,
      address,
      course,
      year,
      block,
      start_of_use,
      end_of_use,
      cancellation_reason,
      cancelled_at,
      rejection_reason,
      profiles!request_form_tbl_user_id_fkey(first_name, middle_name, last_name, ext_name, email, id_number),
      ${childTable}
    `)
    .eq('type', type);

  if (status) query = query.eq('status', status);
  const { data, error } = await query.order('reqform_id', { ascending: false }).range(0, MAX_ADMIN_LIST_ROWS - 1);

  if (error) throw error;

  // The real request_status_enum has no archived value. Keep archive filtering
  // here so active/count queries never send an invalid enum literal to Postgres.
  return (data || []).filter((request) => archived
    ? request.status === ARCHIVED
    : request.status !== ARCHIVED);
};

export const listAdminRequests = async (req, res) => {
  const type = req.params.type;

  try {
    if (type !== 'equipment'&& type !== 'resource') {
      return res.status(400).json({
        success: false,
        error: 'Request type must be equipment or resource.',
      });
    }

    const rawStatus = String(req.query.status || '').trim();
    const all = !rawStatus || ['all', 'all request'].includes(rawStatus.toLowerCase());
    const status = all ? null : toDbStatus(rawStatus);
    if (!all && !status) {
      return res.status(400).json({ success: false, error: 'Invalid request status.' });
    }
    const requests = await fetchRequests(type, false, status);
    const search = String(req.query.search || '').trim().toLowerCase();
    const data = requests.filter((request) => containsSearchTerm(request, type, search)).map((request) => mapRequest(request, type));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    logError('adminRequestsController.failed');
    return res.status(500).json({
      success: false,
      error: 'Failed to load admin requests.',
    });
  }
};

export const listArchivedRequests = async (req, res) => {
  const type = req.params.type;

  try {
    if (type !== 'equipment' && type !== 'resource') {
      return res.status(400).json({
        success: false,
        error: 'Request type must be equipment or resource.',
      });
    }

    const requests = await fetchRequests(type, true);
    const search = String(req.query.search || '').trim().toLowerCase();
    const data = requests
      .filter((request) => containsArchivedSearchTerm(request, type, search))
      .map((request) => mapArchivedRequest(request, type));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    logError('adminRequestsController.failed');
    return res.status(500).json({
      success: false,
      error: 'Failed to load archived requests.',
    });
  }
};

export const getAdminRequestCounts = async (req, res) => {
  const type = req.query.type;

  try {
    if (type !== 'equipment' && type !== 'resource') {
      return res.status(400).json({
        success: false,
        error: 'The type query parameter must be equipment or resource.',
      });
    }

    const requests = await fetchRequests(type);
    const counts = {
      all: requests.length,
      Pending: 0,
      'Ready-To-Claim': 0,
      Borrowed: 0,
      Returned: 0,
      Cancelled: 0,
      Approved: 0,
      Rejected: 0,
    };

    requests.forEach((request) => {
      const status = toUiStatus(request.status);
      counts[status] = (counts[status] || 0) + 1;
    });

    return res.status(200).json({ success: true, data: counts });
  } catch (error) {
    logError('adminRequestsController.failed');
    return res.status(500).json({
      success: false,
      error: 'Failed to load request counts.',
    });
  }
};
