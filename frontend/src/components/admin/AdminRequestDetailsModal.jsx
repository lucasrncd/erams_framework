import { useEffect } from 'react';
import AdminStatusBadge from './AdminStatusBadge';
import { formatRequestDate } from '../../services/requestDate';
import {
  formatTicketId,
  getRequestorFullName,
  getReturnGracePeriodStatus,
  isReturnPendingStatus,
} from './adminRequestHelpers';

function formatTimestampLine(value) {
  const formatted = formatRequestDate(value);
  if (!formatted) return '—';
  return `${formatted.date} • ${formatted.time}`;
}

function DetailField({ label, value, mono = false, fullWidth = false }) {
  return (
    <div className={fullWidth ? 'sm:col-span-2' : ''}>
      <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
        {label}
      </span>
      <span
        className={`block mt-0.5 text-sm font-semibold text-[#222222] break-words ${
          mono ? 'font-mono text-[#550000]' : ''
        }`}
      >
        {value || '—'}
      </span>
    </div>
  );
}

/**
 * AdminRequestDetailsModal Component
 *
 * Expanded request details pop-up modeled after the User Requests modal and EditCatalog modals.
 * Shared across Resources, Equipments, and Archived pages.
 */
export default function AdminRequestDetailsModal({
  request,
  requestType,
  mode = 'active', // 'active' | 'archived'
  saving = false,
  disableEscape = false,
  onClose,
  onOpenUpdate,
  onArchive,
  onRestore,
  onMarkUnread,
}) {
  useEffect(() => {
    if (!request) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !saving && !disableEscape) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [request, saving, disableEscape, onClose]);

  if (!request) return null;

  const resolvedType = (request.type || requestType || 'resource').toLowerCase();
  const isEquipment = resolvedType === 'equipment';
  const ticketId = formatTicketId(request);
  const fullName = getRequestorFullName(request);
  const profile = request.profile || {};
  const statusLabel = request.progress || request.status || 'Pending';
  const isReturnPending = isReturnPendingStatus(statusLabel);
  const returnRequestedAt = request.returnRequestedAt || request.return_requested_at;
  const returnGraceStatus = getReturnGracePeriodStatus({
    returnRequestedAt,
    scheduledReturnAt: request.expectedReturn || request.endOfUse,
    isLate: request.isLate,
    lateMinutes: request.lateMinutes,
  });
  const canUpdate = mode === 'active' && !['Returned', 'Cancelled', 'Rejected'].includes(statusLabel);
  const canArchive = mode === 'active' && ['Returned', 'Cancelled', 'Rejected'].includes(statusLabel);
  const reviewerFullName = request.reviewer
    ? [request.reviewer.first_name, request.reviewer.last_name].filter(Boolean).join(' ').trim()
    : '';
  const reviewedByDisplay =
    request.reviewed_by_name || reviewerFullName || (request.reviewed_by ? 'Admin Reviewer' : 'Not yet reviewed');

  const startFormatted = formatRequestDate(request.startOfUse || request.timeOfUse);
  const endFormatted = formatRequestDate(request.endOfUse || request.expectedReturn);

  const resourceItems = Array.isArray(request.resourceItems) && request.resourceItems.length > 0
    ? request.resourceItems
    : [
        {
          resource_code: request.resourceCode || '—',
          title: request.item || request.title || 'Learning Resource',
          authors: request.authors || '—',
          year: '—',
          course: profile.course || '—',
          category: '—',
        },
      ];

  const equipmentItems = Array.isArray(request.equipmentItems) && request.equipmentItems.length > 0
    ? request.equipmentItems
    : [];

  const academicOrDept = request.section || profile.department || '—';
  const roleLabel = profile.role
    ? String(profile.role).charAt(0).toUpperCase() + String(profile.role).slice(1)
    : '—';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-request-details-title"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] flex flex-col overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── 1. Header ── */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#f0f0f0]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="admin-request-details-title"
              className="text-xl font-bold text-[#550000] font-mono tracking-tight m-0"
            >
              {ticketId}
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                isEquipment
                  ? 'bg-[#550000]/10 text-[#550000] border-[#550000]/20'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              {isEquipment ? 'Equipment' : 'Resource'}
            </span>
            <AdminStatusBadge status={statusLabel} />
          </div>

          <div className="flex items-center gap-2">
            {onMarkUnread && (
              <button
                type="button"
                disabled={saving}
                onClick={() => onMarkUnread(request)}
                className="bg-[#e8e4e4] hover:bg-[#d6d2d2] text-[#444444] text-xs font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span>Mark as Unread</span>
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="text-[#666666] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#f0f0f0] transition-colors cursor-pointer disabled:opacity-50"
              aria-label="Close request details modal"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* ── 2. Scrollable Details Body ── */}
        <div className="overflow-y-auto py-5 space-y-5 pr-1 text-left">
          {/* Requestor Information */}
          <div>
            <h3 className="text-xs font-bold text-[#550000] uppercase tracking-wider mb-2.5">
              Requestor Information
            </h3>
            <div className="bg-[#f7f3f3] border border-[#e5dede] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <DetailField label="Full Name" value={fullName} />
              <DetailField label="Institutional ID Number" value={request.idNo || request.employeeNo || profile.id_number || '—'} mono />
              <DetailField label="Email / School Email" value={request.email || profile.email || '—'} />
              <DetailField
                label={profile.role === 'faculty' ? 'Department / Role' : 'Course / Year / Block'}
                value={profile.role ? `${academicOrDept} (${roleLabel})` : academicOrDept}
              />
              {(profile.address || request.address) && (
                <DetailField label="Address" value={profile.address || request.address} fullWidth />
              )}
            </div>
          </div>

          {/* Item Details */}
          <div>
            <h3 className="text-xs font-bold text-[#550000] uppercase tracking-wider mb-2.5">
              {isEquipment
                ? `Equipment Details${equipmentItems.length > 1 ? ` (${equipmentItems.length} Items)` : ''}`
                : 'Learning Resource Details'}
            </h3>

            {isEquipment ? (
              equipmentItems.length > 0 ? (
                <div className="space-y-3">
                  {equipmentItems.map((eq, idx) => (
                    <div
                      key={eq.eqreq_id || `${eq.equipment_id}-${idx}`}
                      className="bg-[#f4f4f4] border border-[#e2dede] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                    >
                      <DetailField label="Equipment Name" value={eq.equipment_name || '—'} />
                      <DetailField label="Model Code" value={eq.model_code || '—'} mono />
                      <DetailField label="Model Name" value={eq.model_name || '—'} />
                      <DetailField
                        label="Quantity Requested"
                        value={`${eq.quantity_requested || 1} unit${Number(eq.quantity_requested) > 1 ? 's' : ''}`}
                      />
                      {eq.category && <DetailField label="Category" value={eq.category} fullWidth />}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-[#f4f4f4] border border-[#e2dede] rounded-2xl p-4">
                  <DetailField label="Requested Equipment" value={request.equipment || '—'} />
                </div>
              )
            ) : (
              <div className="space-y-3">
                {resourceItems.map((resItem, idx) => (
                  <div
                    key={resItem.resreq_id || `${resItem.resource_id}-${idx}`}
                    className="bg-[#f4f4f4] border border-[#e2dede] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                  >
                    <DetailField label="Resource Code" value={resItem.resource_code || '—'} mono />
                    <DetailField label="Course" value={resItem.course || '—'} />
                    <DetailField label="Title" value={resItem.title || '—'} fullWidth />
                    <DetailField label="Author(s)" value={resItem.authors || '—'} />
                    <DetailField label="Year" value={resItem.year ? String(resItem.year) : '—'} />
                    <DetailField label="Category" value={resItem.category || '—'} fullWidth />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Schedule & Purpose Details */}
          <div>
            <h3 className="text-xs font-bold text-[#550000] uppercase tracking-wider mb-2.5">
              Schedule &amp; Purpose Details
            </h3>
            <div className="bg-[#f7f3f3] border border-[#e5dede] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <DetailField label="Purpose" value={request.purpose || '—'} fullWidth />
              <DetailField label="Subject" value={request.subject || '—'} />
              <DetailField
                label={isEquipment ? 'Location / Room' : 'Location / Address'}
                value={request.location || request.room || request.address || profile.address || '—'}
              />
              {request.endorsingProfessor && (
                <DetailField label="Endorsing Professor" value={request.endorsingProfessor} fullWidth />
              )}
              <div>
                <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                  Start of Use
                </span>
                <span className="block mt-0.5 text-sm font-semibold text-[#222222]">
                  {startFormatted ? (
                    <>
                      {startFormatted.date}{' '}
                      <span className="text-[#999999] font-normal">•</span>{' '}
                      <span className="text-[#550000] font-bold">{startFormatted.time}</span>
                    </>
                  ) : (
                    '—'
                  )}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                  End of Use
                </span>
                <span className="block mt-0.5 text-sm font-semibold text-[#222222]">
                  {endFormatted ? (
                    <>
                      {endFormatted.date}{' '}
                      <span className="text-[#999999] font-normal">•</span>{' '}
                      <span className="text-[#550000] font-bold">{endFormatted.time}</span>
                    </>
                  ) : (
                    '—'
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Audit & Status Trail */}
          <div>
            <h3 className="text-xs font-bold text-[#550000] uppercase tracking-wider mb-2.5">
              Audit &amp; Status Trail
            </h3>
            <div className="bg-[#f4f4f4] border border-[#e2dede] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <DetailField label="Submitted Date" value={formatTimestampLine(request.createdAt)} />
              <DetailField label="Reviewed By" value={reviewedByDisplay} />
              <DetailField label="Claimed At" value={formatTimestampLine(request.claimedAt)} />
              <DetailField label="Returned At" value={formatTimestampLine(request.returnedAt)} />
              {(isReturnPending || returnRequestedAt) && (
                <DetailField label="Return Requested At" value={formatTimestampLine(returnRequestedAt)} />
              )}
              <div>
                <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                  {isReturnPending ? 'Return Request Window' : 'Late Return Status'}
                </span>
                <div className="mt-1">
                  {isReturnPending ? (
                    returnGraceStatus.status === 'late' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                        Late (+{returnGraceStatus.lateMinutes} mins — 1 warning added)
                      </span>
                    ) : returnGraceStatus.status === 'within-grace' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Within 30-minute grace period
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                        Return timing unavailable
                      </span>
                    )
                  ) : request.isLate ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                      Late ({request.lateMinutes || 0} mins)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      On Time
                    </span>
                  )}
                </div>
              </div>
            </div>

            {request.cancelReason && (
              <div className="mt-3 bg-red-50 border border-red-200 rounded-2xl p-4">
                <span className="text-[11px] font-bold text-red-700 uppercase tracking-wider block">
                  Cancellation Reason
                </span>
                <p className="text-sm text-[#222222] mt-1 mb-0 leading-relaxed">
                  {request.cancelReason}
                </p>
                {request.cancelDate && (
                  <p className="text-xs text-red-700/80 mt-1 mb-0">
                    Cancelled on: {formatTimestampLine(request.cancelDate)}
                  </p>
                )}
              </div>
            )}

            {request.rejectionReason && (
              <div className="mt-3 bg-[#550000]/5 border border-[#550000]/25 rounded-2xl p-4">
                <span className="text-[11px] font-bold text-[#550000] uppercase tracking-wider block">
                  Rejection Reason
                </span>
                <p className="text-sm text-[#222222] mt-1 mb-0 leading-relaxed">
                  {request.rejectionReason}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── 3. Footer Actions ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#f0f0f0]">
          <div className="flex flex-wrap items-center gap-2">
            {mode === 'archived' ? (
              onRestore && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onRestore(request.id)}
                  className="bg-[#550000] hover:bg-[#3a0000] text-white px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Restoring…' : 'Restore Request'}
                </button>
              )
            ) : (
              <>
                {onOpenUpdate && (
                  <button
                    type="button"
                    disabled={saving || !canUpdate}
                    onClick={() => onOpenUpdate(request)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      saving || !canUpdate
                        ? 'border border-[#d3d3d3] text-[#999999] bg-[#f7f3f3] cursor-not-allowed'
                        : 'bg-[#550000] hover:bg-[#3a0000] text-white cursor-pointer shadow-xs'
                    }`}
                  >
                    {saving && canUpdate ? (
                      <span className="inline-flex items-center gap-2">
                        <svg
                          className="h-4 w-4 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
                          />
                        </svg>
                        Updating &amp; Sending Email...
                      </span>
                    ) : (
                      'Update Status'
                    )}
                  </button>
                )}
                {onArchive && (
                  <button
                    type="button"
                    disabled={saving || !canArchive}
                    onClick={() => onArchive(request.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      saving || !canArchive
                        ? 'border border-[#d3d3d3] text-[#999999] bg-[#f7f3f3] cursor-not-allowed'
                        : 'border border-rose-600 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer'
                    }`}
                  >
                    Archive
                  </button>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="border border-[#d3d3d3] bg-white hover:bg-[#f7f3f3] text-[#222222] px-5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
