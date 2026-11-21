import { useState } from 'react';

export default function ReturnConfirmationModal({
  request,
  onClose,
  onConfirm,
  isSubmitting = false,
}) {
  const [step, setStep] = useState('confirm'); // 'confirm' | 'pending_verification'
  const [errorMessage, setErrorMessage] = useState('');

  if (!request) return null;

  const isEquipment = (request?.type || '').toLowerCase() === 'equipment';
  const itemName = isEquipment
    ? request?.model_name || request?.equipment_name || 'Equipment'
    : request?.title || 'Learning Resource';

  const handleConfirm = async () => {
    if (isSubmitting) return;
    setErrorMessage('');
    try {
      await onConfirm(request);
      setStep('pending_verification');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to submit return request.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="return-modal-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="bg-white rounded-2xl border border-[#d3d3d3] max-w-md w-full shadow-2xl overflow-hidden p-6 relative animate-in fade-in zoom-in-95 duration-200 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {step === 'confirm' ? (
          /* ─── Step A: Confirmation Prompt ─── */
          <>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3
                  id="return-modal-title"
                  className="text-lg font-bold text-[#550000] m-0"
                >
                  Confirm Item Return
                </h3>
                <p className="text-xs text-[#666666] mt-0.5 m-0">
                  Request <strong className="text-[#222222]">{request.req_id}</strong> &bull; {itemName}
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 bg-blue-50 text-blue-700 border-blue-200">
                Borrowed
              </span>
            </div>

            <p className="text-sm text-[#444444] my-4 leading-relaxed">
              Are you sure you have already returned this item?
            </p>

            {errorMessage && (
              <p className="text-xs text-red-600 font-medium mb-3 m-0">
                {errorMessage}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#f0f0f0]">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#222222] bg-white hover:bg-gray-100 border border-[#d3d3d3] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirm}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 transition-all shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  'Confirm'
                )}
              </button>
            </div>
          </>
        ) : (
          /* ─── Step B: Post-Confirmation Message ─── */
          <>
            <div className="flex flex-col items-center text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 border border-emerald-200">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>

              <h3
                id="return-modal-title"
                className="text-lg font-bold text-[#222222] m-0 mb-2"
              >
                Return Submitted
              </h3>

              <div className="w-full bg-amber-50/80 border border-amber-300 rounded-xl p-3.5 my-3">
                <p className="text-sm font-semibold text-amber-900 m-0">
                  return pending. please wait for the admin to verify it
                </p>
              </div>

              <p className="text-xs text-[#666666] mt-1 mb-5 leading-relaxed">
                Your return timestamp has been recorded. Once the administrator checks and verifies the returned item, your request will be marked as returned.
              </p>

              <button
                type="button"
                onClick={onClose}
                className="w-full px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 transition-colors cursor-pointer shadow-xs"
              >
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
