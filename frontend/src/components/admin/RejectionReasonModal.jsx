import { useEffect, useState } from 'react';
import {
  REJECTION_REASON_OPTIONS,
  formatTicketId,
  getRequestItemSummary,
  getRequestorShortName,
} from './adminRequestHelpers';

/**
 * RejectionReasonModal Component
 *
 * Triggered when an admin selects "Rejected" and clicks "Save Status"
 * in UpdateRequestStatusModal. Collects one or more structured reasons
 * (plus conditional custom text for "Others") before persisting to DB.
 */
export default function RejectionReasonModal({
  request,
  requestType = 'resource',
  saving = false,
  onClose,
  onConfirm,
}) {
  const [selectedReasons, setSelectedReasons] = useState([]);
  const [otherReason, setOtherReason] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saving, onClose]);

  const hasOthersChecked = selectedReasons.includes('Others');
  const trimmedOther = otherReason.trim();
  const hasSelection = selectedReasons.length > 0;
  const isValid = hasSelection && (!hasOthersChecked || trimmedOther.length > 0);

  const toggleReason = (option) => {
    setValidationError('');
    setSelectedReasons((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!hasSelection) {
      setValidationError('Please select at least one rejection reason.');
      return;
    }

    if (hasOthersChecked && !trimmedOther) {
      setValidationError('Please specify the custom reason for "Others".');
      return;
    }

    const parts = selectedReasons
      .filter((reason) => reason !== 'Others')
      .concat(hasOthersChecked ? [trimmedOther] : []);

    const combinedReason = parts.join('; ');
    await onConfirm(combinedReason);
  };

  const ticketId = formatTicketId(request);
  const requestorName = getRequestorShortName(request);
  const itemSummary = getRequestItemSummary(request, requestType);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rejection-reason-title"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-lg w-full p-6 max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-4 border-b border-[#f0f0f0]">
          <div>
            <h2 id="rejection-reason-title" className="text-xl font-bold text-[#550000] m-0">
              Rejection Reason
            </h2>
            <p className="text-xs text-[#666666] mt-1 mb-0">
              Select the reason(s) for rejecting{' '}
              <span className="font-mono font-bold text-[#550000]">{ticketId}</span>.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="text-[#666666] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#f0f0f0] transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close rejection reason modal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4 overflow-y-auto pr-1">
          {request && (
            <div className="bg-[#f7f3f3] border border-[#e5dede] rounded-2xl px-4 py-3 text-xs">
              <div className="font-bold text-[#222222]">{requestorName}</div>
              <div className="text-[#555555] truncate mt-0.5" title={itemSummary.primary}>
                {itemSummary.primary}
              </div>
            </div>
          )}

          <fieldset disabled={saving} className="space-y-2">
            <legend className="text-xs font-bold text-[#222222] uppercase tracking-wider mb-1.5">
              Select Reason(s) <span className="text-[#550000]">*</span>
            </legend>

            <div className="space-y-2">
              {REJECTION_REASON_OPTIONS.map((option) => {
                const checked = selectedReasons.includes(option);
                return (
                  <label
                    key={option}
                    className={`flex items-start gap-3 p-3 rounded-2xl border text-xs sm:text-sm cursor-pointer transition-all select-none ${
                      checked
                        ? 'border-[#550000] bg-[#550000]/5 text-[#222222] font-semibold'
                        : 'border-[#d3d3d3] bg-white hover:bg-[#faf8f8] text-[#333333]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleReason(option)}
                      className="mt-0.5 h-4 w-4 rounded border-[#d3d3d3] accent-[#550000] cursor-pointer shrink-0"
                    />
                    <span className="leading-snug">{option}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {hasOthersChecked && (
            <div className="animate-fade-in">
              <label
                htmlFor="custom-rejection-reason"
                className="block text-xs font-bold text-[#222222] mb-1.5"
              >
                Specify Other Reason <span className="text-[#550000]">*</span>
              </label>
              <textarea
                id="custom-rejection-reason"
                rows={3}
                autoFocus
                disabled={saving}
                value={otherReason}
                onChange={(e) => {
                  setOtherReason(e.target.value);
                  setValidationError('');
                }}
                placeholder="Specify other rejection reason..."
                className="w-full p-3 bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl text-xs sm:text-sm text-[#222222] focus:outline-none focus:border-[#550000] focus:ring-1 focus:ring-[#550000]"
              />
            </div>
          )}

          {validationError && (
            <p role="alert" className="text-xs font-semibold text-[#550000] bg-[#550000]/10 border border-[#550000]/25 rounded-xl px-3.5 py-2 m-0">
              {validationError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#f0f0f0]">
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
              disabled={saving || !isValid}
              className="bg-[#550000] hover:bg-[#3a0000] text-white px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Rejecting…' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
