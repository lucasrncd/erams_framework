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

  try {
    const { data: current, error: readError } = await supabaseAdmin
      .from('request_form_tbl')
      .select('reqform_id, user_id, type, status, purpose, start_of_use, end_of_use, return_requested_at, is_late, late_minutes')
      .eq('reqform_id', requestId)
      .maybeSingle();
    if (readError) throw readError;
    if (!current) return res.status(404).json({ success: false, error: 'Active request not found.' });

    if (status === 'rejected' && current.status !== 'pending') {
      return res.status(400).json({ success: false, error: 'Only pending requests can be rejected.' });
    }
    if (expectedStatus && current.status !== expectedStatus) {
      return res.status(409).json({ success: false, error: 'Request status changed. Refresh before saving this decision.' });
    }
    if (expectedStatus && !isAllowedRequestTransition(current.status, status)) {
      return res.status(409).json({ success: false, error: 'This request status transition is not allowed.' });
    }

    const now = new Date();
    const update = { status, updated_at: now.toISOString() };
    if (status === 'cancelled') Object.assign(update, { cancellation_reason: remarks, cancelled_at: now.toISOString() });
    if (status === 'rejected') update.rejection_reason = rejectionReason;
    if (status === 'borrowed') update.claimed_at = now.toISOString();
    if (status === 'returned') update.returned_at = now.toISOString();
    if (['ready_to_claim', 'borrowed', 'returned', 'cancelled', 'rejected'].includes(status)) {
      update.reviewed_by = req.admin.id;
    }

    // Admin may complete a return directly from Borrowed. Apply the same grace-period check
    // only when the borrower has not already frozen the timer with a return request.
    let latePenaltyUserId = null;
    if (status === 'returned' && current.status === 'borrowed' && !current.return_requested_at) {
      const elapsedMinutes = Math.floor((now.getTime() - new Date(current.end_of_use).getTime()) / (1000 * 60));
      const isLate = elapsedMinutes > 30;
      update.is_late = isLate;
      update.late_minutes = isLate ? elapsedMinutes : 0;
      if (isLate) latePenaltyUserId = current.user_id;
    }

    let requestQuery = supabaseAdmin
      .from('request_form_tbl')
      .update(update)
      .eq('reqform_id', requestId)
      .eq('status', current.status)
      // Archive/restore is handled by the dedicated archive endpoints.
    const { data, error } = await requestQuery.select('*').maybeSingle();
    if (error) throw error;
    if (!data) return res.status(409).json({ success: false, error: 'Request status changed. Refresh before saving this decision.' });

    if (latePenaltyUserId) {
      const { data: profile, error: profileError } = await supabaseAdmin
        .from('profiles').select('warnings').eq('id', latePenaltyUserId).single();
      if (profileError) throw profileError;
      const newWarnings = Number(profile?.warnings || 0) + 1;
      const profileUpdate = { warnings: newWarnings, updated_at: now.toISOString() };
      if (newWarnings === 2) profileUpdate.suspended_until = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      else if (newWarnings >= 3) profileUpdate.verification_status = 'suspended';
      const { error: warningError } = await supabaseAdmin.from('profiles').update(profileUpdate).eq('id', latePenaltyUserId);
      if (warningError) throw warningError;
    }

    let emailSent = false;
    if (['ready_to_claim', 'rejected', 'returned'].includes(status)) {
      try {
        const [{ data: profile }, itemResult] = await Promise.all([
          supabaseAdmin.from('profiles').select('email, school_email, first_name, last_name').eq('id', current.user_id).maybeSingle(),
          current.type === 'equipment'
            ? supabaseAdmin.from('equipment_request_tbl').select('equipment_list_tbl(equipment_name, model_name)').eq('reqform_id', requestId)
            : supabaseAdmin.from('resource_request_tbl').select('resource_list_tbl(title)').eq('reqform_id', requestId),
        ]);
        const items = itemResult.data || [];
        const itemsSummary = current.type === 'equipment'
          ? items.map((item) => [item.equipment_list_tbl?.equipment_name, item.equipment_list_tbl?.model_name].filter(Boolean).join(' ')).filter(Boolean).join(', ')
          : items.map((item) => item.resource_list_tbl?.title).filter(Boolean).join(', ');
        const emailResult = await sendRequestStatusEmail({
          toEmail: profile?.email || profile?.school_email,
          status,
          recipientName: [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'Borrower',
          ticketId: requestId,
          requestType: current.type,
          purpose: current.purpose,
          startOfUse: current.start_of_use,
          endOfUse: current.end_of_use,
          itemsSummary,
        });
        emailSent = Boolean(emailResult?.success);
      } catch (emailError) {
        logError('adminRequestActionsController.email.failed', emailError);
      }
    }

    return res.status(200).json({
      success: true,
      data,
      emailSent,
      message: `Request #${requestId} → '${toUiStatus(status)}'.`,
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
