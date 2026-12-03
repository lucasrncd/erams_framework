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

const composeSection = (profile) => [
  profile?.course,
  profile?.year,
  profile?.block,
].filter((part) => part !== null && part !== undefined && String(part).trim() !== '')
  .map((part) => String(part).trim())
  .join(' ');

const formatTicketToken = (reqformId) => {
  const num = Number(reqformId);
  return Number.isFinite(num) && num > 0 ? `REQ-${String(num).padStart(4, '0')}` : '';
};

const containsSearchTerm = (request, type, search) => {
  if (!search) return true;

  const profile = request.profiles;
  const resolvedType = type || request.type;
  const linkedItems = resolvedType === 'equipment'
    ? (request.equipment_request_tbl || []).flatMap((link) => [
      link.equipment_list_tbl?.equipment_name,
      link.equipment_list_tbl?.model_name,
      link.equipment_list_tbl?.model_code,
      link.equipment_list_tbl?.category,
    ])
    : (request.resource_request_tbl || []).flatMap((link) => [
      link.resource_list_tbl?.title,
      link.resource_list_tbl?.resource_code,
      link.resource_list_tbl?.authors,
      link.resource_list_tbl?.course,
      link.resource_list_tbl?.category,
    ]);
  const searchableValues = [
    request.reqform_id,
    formatTicketToken(request.reqform_id),
    composeName(profile),
    profile?.email,
    profile?.id_number,
    profile?.course,
    request.purpose,
    request.subject,
    request.location,
    request.endorsing_professor,
    profile?.address,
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
      link.equipment_list_tbl?.model_code,
      link.equipment_list_tbl?.category,
    ])
    : (request.resource_request_tbl || []).flatMap((link) => [
      link.resource_list_tbl?.title,
      link.resource_list_tbl?.resource_code,
      link.resource_list_tbl?.course,
      link.resource_list_tbl?.category,
    ]);

  return [
    request.reqform_id,
    formatTicketToken(request.reqform_id),
    composeName(profile),
    profile?.email,
    profile?.id_number,
    profile?.course,
    ...linkedItems,
  ].some((value) => (
    value !== null
    && value !== undefined
    && String(value).toLowerCase().includes(search)
  ));
};

const composeReviewerName = (reviewer) => [
  reviewer?.first_name,
  reviewer?.last_name,
].filter((part) => part !== null && part !== undefined && String(part).trim() !== '').join(' ');

const mapRequest = (request, type) => {
  const resolvedType = type || request.type;
  const profile = request.profiles;
  const reviewer = request.reviewer;
  const reviewerName = composeReviewerName(reviewer);
  const progress = toUiStatus(request.status);
  const base = {
    id: request.reqform_id,
    reqform_id: request.reqform_id,
    user_id: request.user_id,
    reviewed_by: request.reviewed_by || null,
    reviewed_by_name: reviewerName || null,
    reviewer: reviewer ? {
      id: reviewer.id,
      first_name: reviewer.first_name || '',
      last_name: reviewer.last_name || '',
    } : null,
    type: resolvedType,
    status: request.status,
    fullName: composeName(profile),
    email: profile?.email || '',
    idNo: profile?.id_number || '',
    purpose: request.purpose || '',
    section: composeSection(profile),
    startOfUse: request.start_of_use,
    endOfUse: request.end_of_use,
    claimedAt: request.claimed_at || null,
    returnRequestedAt: request.return_requested_at || null,
    returnedAt: request.returned_at || null,
    isLate: Boolean(request.is_late),
    lateMinutes: Number(request.late_minutes || 0),
    createdAt: request.created_at || null,
    progress,
    cancelReason: request.cancellation_reason || null,
    cancelDate: request.cancelled_at || null,
    rejectionReason: request.rejection_reason || null,
    profile: profile ? {
      id: profile.id,
      id_number: profile.id_number || '',
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      middle_name: profile.middle_name || '',
      ext_name: profile.ext_name || '',
      email: profile.email || '',
      role: profile.role || '',
      course: profile.course || '',
      year: profile.year ?? null,
      block: profile.block || '',
      department: profile.department || '',
      address: profile.address || '',
    } : null,
  };

  if (resolvedType === 'equipment') {
    const equipmentItems = (request.equipment_request_tbl || []).map((link) => ({
      eqreq_id: link.eqreq_id,
      equipment_id: link.equipment_id,
      quantity_requested: Number(link.quantity_requested || 0),
      equipment_name: link.equipment_list_tbl?.equipment_name || '',
      model_code: link.equipment_list_tbl?.model_code || '',
      model_name: link.equipment_list_tbl?.model_name || '',
      category: link.equipment_list_tbl?.category || '',
    }));

    const equipment = equipmentItems
      .map((item) => {
        if (!item.equipment_name) return null;
        const modelParts = [item.model_name, item.model_code].filter(Boolean).join(' · ');
        const label = modelParts ? `${item.equipment_name} (${modelParts})` : item.equipment_name;
        return `${label} (x${item.quantity_requested})`;
      })
      .filter(Boolean)
      .join(', ');

    return {
      ...base,
      subject: request.subject || '',
      location: request.location || '',
      endorsingProfessor: request.endorsing_professor || '',
      equipment,
      equipmentItems,
      timeOfUse: request.start_of_use,
    };
  }

  const resourceItems = (request.resource_request_tbl || []).map((link) => ({
    resreq_id: link.resreq_id,
    resource_id: link.resource_id,
    resource_code: link.resource_list_tbl?.resource_code || '',
    title: link.resource_list_tbl?.title || '',
    authors: link.resource_list_tbl?.authors || '',
    year: link.resource_list_tbl?.year ?? null,
    course: link.resource_list_tbl?.course || '',
    category: link.resource_list_tbl?.category || '',
  }));

  const item = resourceItems
    .map((entry) => entry.title)
    .filter(Boolean)
    .join(', ');

  return {
    ...base,
    address: profile?.address || '',
    item,
    resourceCode: resourceItems.map((entry) => entry.resource_code).filter(Boolean).join(', '),
    authors: resourceItems.map((entry) => entry.authors).filter(Boolean).join('; '),
    resourceItems,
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

const fetchRequests = async (type = null, archived = false, status = null) => {
  const childSelect = type === 'equipment'
    ? 'equipment_request_tbl(eqreq_id, equipment_id, quantity_requested, equipment_list_tbl(equipment_id, equipment_name, model_code, model_name, category))'
    : type === 'resource'
      ? 'resource_request_tbl(resreq_id, resource_id, resource_list_tbl(resource_id, resource_code, title, authors, year, course, category))'
      : `equipment_request_tbl(eqreq_id, equipment_id, quantity_requested, equipment_list_tbl(equipment_id, equipment_name, model_code, model_name, category)),
         resource_request_tbl(resreq_id, resource_id, resource_list_tbl(resource_id, resource_code, title, authors, year, course, category))`;

  let query = supabaseAdmin
    .from('request_form_tbl')
    .select(`
      reqform_id,
      user_id,
      reviewed_by,
      type,
      status,
      purpose,
      subject,
      location,
      endorsing_professor,
      start_of_use,
      end_of_use,
      claimed_at,
      return_requested_at,
      returned_at,
      cancellation_reason,
      cancelled_at,
      rejection_reason,
      is_late,
      late_minutes,
      created_at,
      profiles!request_form_tbl_user_id_fkey(id, id_number, first_name, last_name, middle_name, ext_name, email, role, course, year, block, department, address),
      reviewer:profiles!request_form_tbl_reviewed_by_fkey(id, first_name, last_name),
      ${childSelect}
    `);

  if (type) query = query.eq('type', type);
  if (status) query = query.eq('status', status);
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('reqform_id', { ascending: false })
    .range(0, MAX_ADMIN_LIST_ROWS - 1);

  if (error) throw error;

  const filtered = (data || []).filter((request) => archived
    ? request.status === ARCHIVED
    : request.status !== ARCHIVED);

  const missingReviewerIds = [...new Set(
    filtered
      .filter((request) => request.reviewed_by && !request.reviewer)
      .map((request) => request.reviewed_by)
  )];

  if (missingReviewerIds.length > 0) {
    const { data: reviewers } = await supabaseAdmin
      .from('profiles')
      .select('id, first_name, last_name')
      .in('id', missingReviewerIds);

    if (Array.isArray(reviewers) && reviewers.length > 0) {
      const reviewerById = new Map(reviewers.map((rev) => [rev.id, rev]));
      filtered.forEach((request) => {
        if (request.reviewed_by && !request.reviewer) {
          request.reviewer = reviewerById.get(request.reviewed_by) || null;
        }
      });
    }
  }

  return filtered;
};

export const listAdminRequests = async (req, res) => {
  const rawType = req.params.type ?? req.query.type;
  const normalizedType = rawType ? String(rawType).trim().toLowerCase() : null;
  const type = normalizedType === 'all' ? null : normalizedType;

  try {
    if (type !== null && type !== 'equipment' && type !== 'resource') {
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
    const data = requests
      .filter((request) => containsSearchTerm(request, type, search))
      .map((request) => mapRequest(request, type));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    logError('adminRequestsController.failed', error);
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
    logError('adminRequestsController.failed', error);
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
      'Return Pending': 0,
      Returned: 0,
      Cancelled: 0,
      Rejected: 0,
    };

    requests.forEach((request) => {
      const status = toUiStatus(request.status);
      counts[status] = (counts[status] || 0) + 1;
    });

    return res.status(200).json({ success: true, data: counts });
  } catch (error) {
    logError('adminRequestsController.failed', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to load request counts.',
    });
  }
};
