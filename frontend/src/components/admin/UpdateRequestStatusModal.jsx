import { useEffect, useState } from 'react';
import AdminStatusBadge from './AdminStatusBadge';
import { allowedRequestStatuses } from '../../services/requestStatus';
import {
  formatTicketId,
  getRequestItemSummary,
  getRequestorShortName,
} from './adminRequestHelpers';

/**
 * UpdateRequestStatusModal Component
 *
 * Triggered by the table row's "Update" button.
 * Lets the admin select any valid next status from allowedRequestStatuses,
 * and hands off Cancelled / Returned selections to the confirmation modals.
 */
export default function UpdateRequestStatusModal({
  request,
  requestType = 'resource',
  saving = false,
  onClose,
  onConfirm,
}) {
  const options = request ? allowedRequestStatuses(request.progress) : [];
  const [selectedStatus, setSelectedStatus] = useState(() => options[0] || '');

  useEffect(() => {
    if (!request) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [request, saving, onClose]);

  if (!request) return null;

  const ticketId = formatTicketId(request);
  const requestorName = getRequestorShortName(request);
  const itemSummary = getRequestItemSummary(request, requestType);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedStatus || saving) return;
    onConfirm(request, selectedStatus);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-request-status-title"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-lg w-full p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-4 border-b border-[#f0f0f0]">
          <div>
            <h2 id="update-request-status-title" className="text-xl font-bold text-[#550000] m-0">
              Update Request Status
            </h2>
            <p className="text-xs text-[#666666] mt-1 mb-0">
              Select the next progress state for <span className="font-mono font-bold text-[#550000]">{ticketId}</span>.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="text-[#666666] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#f0f0f0] transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close status update modal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="bg-[#f7f3f3] border border-[#e5dede] rounded-2xl p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#222222] text-sm">{requestorName}</span>
              <AdminStatusBadge status={request.progress} />
            </div>
            <p className="text-[#555555] m-0 truncate" title={itemSummary.primary}>
              {itemSummary.primary}
            </p>
          </div>

          <fieldset disabled={saving} className="space-y-2">
            <legend className="text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
              New Status
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {options.map((statusOption) => {
                const isSelected = selectedStatus === statusOption;
                const isRejectedOption = statusOption === 'Rejected';
                return (
                  <button
                    key={statusOption}
                    type="button"
                    onClick={() => setSelectedStatus(statusOption)}
                    className={`flex items-center justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? isRejectedOption
                          ? 'border-[#550000] bg-[#550000] text-white ring-1 ring-[#550000]'
                          : 'border-[#550000] bg-[#550000]/5 ring-1 ring-[#550000]'
                        : isRejectedOption
                          ? 'border-[#550000]/35 bg-[#550000]/5 hover:bg-[#550000]/10'
                          : 'border-[#d3d3d3] bg-white hover:bg-[#faf8f8]'
                    }`}
                  >
                    <AdminStatusBadge
                      status={statusOption}
                      solid={isSelected && isRejectedOption}
                    />
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected
                          ? isRejectedOption
                            ? 'border-white bg-white'
                            : 'border-[#550000] bg-[#550000]'
                          : isRejectedOption
                            ? 'border-[#550000]/50'
                            : 'border-[#d3d3d3]'
                      }`}
                    >
                      {isSelected && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isRejectedOption ? 'bg-[#550000]' : 'bg-white'
                          }`}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {(selectedStatus === 'Cancelled' || selectedStatus === 'Returned' || selectedStatus === 'Rejected') && (
            <p className="text-xs text-[#666666] bg-[#f4f4f4] rounded-xl px-3.5 py-2.5 m-0">
              {selectedStatus === 'Cancelled'
                ? 'Next step: you will be asked to enter a cancellation reason.'
                : selectedStatus === 'Rejected'
                  ? 'Next step: you will be asked to select one or more rejection reasons.'
                  : 'Next step: you will be asked to confirm that the item has been returned.'}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="border border-[#d3d3d3] bg-white hover:bg-[#f7f3f3] text-[#222222] px-5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !selectedStatus}
              className="bg-[#550000] hover:bg-[#3a0000] text-white px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
            >
              {saving
                ? 'Updating…'
                : selectedStatus === 'Cancelled' || selectedStatus === 'Returned'
                  ? 'Continue →'
                  : 'Save Status'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
