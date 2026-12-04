import { logError } from '../utils/securityLog.js';
import { supabaseAdmin } from '../config/supabase.js';
import { toDbStatus, toUiStatus } from '../utils/statusMap.js';
import { isAllowedRequestTransition } from '../utils/requestTransitions.js';
import { canArchiveStatus } from '../utils/archivePolicy.js';
import { sendRequestStatusEmail } from '../services/emailService.js';

const parseRequestId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const sendStatusUpdateEmail = async (requestId, status) => {
  const { data: request, error } = await supabaseAdmin
    .from('request_form_tbl')
    .select(`
      reqform_id,
      type,
      purpose,
      start_of_use,
      end_of_use,
      profiles!request_form_tbl_user_id_fkey(first_name, last_name, email, school_email),
      equipment_request_tbl(quantity_requested, equipment_list_tbl(equipment_name, model_name, model_code)),
      resource_request_tbl(resource_list_tbl(title, resource_code))
    `)
    .eq('reqform_id', requestId)
    .maybeSingle();

  if (error) throw error;
  if (!request) return { success: false, error: 'Request not found for email notification.' };

  const profile = request.profiles || {};
  const items = request.type === 'equipment'
    ? (request.equipment_request_tbl || []).map((link) => {
      const equipment = link.equipment_list_tbl || {};
      const model = [equipment.model_name, equipment.model_code].filter(Boolean).join(' · ');
      return `${equipment.equipment_name || 'Equipment'}${model ? ` (${model})` : ''} (x${link.quantity_requested || 1})`;
    })
    : (request.resource_request_tbl || []).map((link) => {
      const resource = link.resource_list_tbl || {};
      return `${resource.title || 'Learning resource'}${resource.resource_code ? ` (${resource.resource_code})` : ''}`;
    });

  return sendRequestStatusEmail({
    toEmail: profile.email || profile.school_email,
    status,
    recipientName: [profile.first_name, profile.last_name].filter(Boolean).join(' ') || 'Borrower',
    ticketId: request.reqform_id,
    requestType: request.type,
    purpose: request.purpose,
    startOfUse: request.start_of_use,
    endOfUse: request.end_of_use,
    itemsSummary: items.filter(Boolean).join(', '),
  });
};

const updateArchiveState = async (req, res, archive) => {
  const requestId = parseRequestId(req.params.id);
  if (!requestId) return res.status(400).json({ success: false, error: 'Request ID must be a positive integer.' });

  try {
    const { data: current, error: readError } = await supabaseAdmin
      .from('request_form_tbl')
      .select('reqform_id, status, previous_status')
      .eq('reqform_id', requestId)
      .maybeSingle();
    if (readError) throw readError;
    if (!current) return res.status(404).json({ success: false, error: 'Request not found.' });

    if (archive && !canArchiveStatus(current.status)) {
      return res.status(409).json({
        success: false,
        error: 'Only returned, cancelled, or rejected requests can be archived.',
      });
    }

    if (!archive && current.status !== 'archived') {
      return res.status(409).json({ success: false, error: 'Only archived requests can be restored.' });
    }

    const restoredStatus = current.previous_status;
    if (!archive && !canArchiveStatus(restoredStatus)) {
      return res.status(409).json({
        success: false,
        error: 'Archived request has no valid previous concluded status.',
      });
    }

    const nextStatus = archive ? 'archived' : restoredStatus;
    const { data, error } = await supabaseAdmin
      .from('request_form_tbl')
      .update({
        status: nextStatus,
        previous_status: archive ? current.status : null,
        updated_at: new Date().toISOString(),
      })
      .eq('reqform_id', requestId)
      .eq('status', current.status)
      .select('reqform_id, status')
      .maybeSingle();
    if (error) throw error;
    if (!data) return res.status(409).json({ success: false, error: 'Request status changed. Refresh before trying again.' });
    return res.status(200).json({ success: true, message: `Request #${requestId} ${archive ? 'archived' : 'restored'}.` });
  } catch (error) {
    logError('adminRequestActionsController.failed', error);
    return res.status(500).json({ success: false, error: `Failed to ${archive ? 'archive' : 'restore'} request.` });
  }
};

export const updateAdminRequestProgress = async (req, res) => {
  const requestId = parseRequestId(req.params.id);
  const status = toDbStatus(req.body?.progress);
  const expectedStatus = req.body?.expectedStatus === undefined ? null : toDbStatus(req.body.expectedStatus);
  const remarks = String(req.body?.remarks ?? '').trim();
  const rejectionReason = String(req.body?.rejection_reason ?? req.body?.remarks ?? '').trim();
  const returnConfirmed = req.body?.returnConfirmed === true;
  if (!requestId) return res.status(400).json({ success: false, error: 'Request ID must be a positive integer.' });
  if (!status) return res.status(400).json({ success: false, error: 'Invalid progress status.' });
  if (req.body?.expectedStatus !== undefined && !expectedStatus) return res.status(400).json({ success: false, error: 'Invalid expected request status.' });
  if (['cancelled', 'returned', 'rejected'].includes(expectedStatus)) return res.status(409).json({ success: false, error: 'Concluded requests cannot be progressed further.' });
  if (expectedStatus && !isAllowedRequestTransition(expectedStatus, status)) return res.status(409).json({ success: false, error: 'This request status transition is not allowed.' });
  if (status === 'cancelled' && !remarks) {
    return res.status(400).json({ success: false, error: 'Remarks are required when cancelling a request.' });
  }
  if (status === 'rejected' && !rejectionReason) {
    return res.status(400).json({ success: false, error: 'Rejection reason is required when rejecting a request.' });
  }
  if (status === 'returned' && !returnConfirmed) return res.status(400).json({ success: false, error: 'Return confirmation is required before completing this request.' });

  const now = new Date().toISOString();
  const update = { status, updated_at: now };
  if (status === 'cancelled') Object.assign(update, { cancellation_reason: remarks, cancelled_at: now });
  if (status === 'rejected') update.rejection_reason = rejectionReason;
  if (status === 'borrowed') update.claimed_at = now;
  if (status === 'returned') update.returned_at = now;
  if (['ready_to_claim', 'borrowed', 'returned', 'cancelled', 'rejected'].includes(status)) {
    update.reviewed_by = req.admin.id;
  }
  // TODO: Enable equipment stock changes on borrowed/returned only after team approval.

  try {
    let requestQuery = supabaseAdmin
      .from('request_form_tbl')
      .update(update)
      .eq('reqform_id', requestId)
      // Archive/restore is handled by the dedicated archive endpoints.
    if (expectedStatus) requestQuery = requestQuery.eq('status', expectedStatus);
    const { data, error } = await requestQuery.select('reqform_id').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(expectedStatus ? 409 : 404).json({ success: false, error: expectedStatus ? 'Request status changed. Refresh before saving this decision.' : 'Active request not found.' });
    let emailSent = null;
    const emailStatuses = ['ready_to_claim', 'borrowed', 'returned', 'rejected', 'cancelled'];
    if (emailStatuses.includes(status)) {
      try {
        const emailResult = await sendStatusUpdateEmail(requestId, status);
        emailSent = Boolean(emailResult?.success);
      } catch (emailError) {
        logError('adminRequestActionsController.email_failed', emailError);
        emailSent = false;
      }
    }

    return res.status(200).json({
      success: true,
      message: `Request #${requestId} → '${toUiStatus(status)}'.`,
      ...(emailStatuses.includes(status) ? { emailSent } : {}),
    });
  } catch (error) {
    logError('adminRequestActionsController.failed', error);
    return res.status(500).json({ success: false, error: 'Failed to update request progress.' });
  }
};

export const archiveAdminRequest = (req, res) => updateArchiveState(req, res, true);
export const restoreAdminRequest = (req, res) => updateArchiveState(req, res, false);

export const deleteAdminRequest = async (req, res) => {
  const requestId = parseRequestId(req.params.id);
  if (!requestId) return res.status(400).json({ success: false, error: 'Request ID must be a positive integer.' });
  try {
    const { data, error } = await supabaseAdmin.rpc('delete_request_v2', { p_request_id: requestId });
    if (error) {
      if (['PGRST202', '42883'].includes(error.code)) return res.status(503).json({ success: false, error: 'Request deletion requires the admin integrity database migration. No changes were saved.' });
      throw error;
    }
    if (!data) return res.status(404).json({ success: false, error: 'Request not found.' });
    return res.status(200).json({ success: true, message: `Request #${requestId} deleted.` });
  } catch (error) {
    logError('adminRequestActionsController.failed', error);
    return res.status(500).json({ success: false, error: 'Failed to delete request.' });
  }
};
