import { useState } from 'react';

const RESOURCE_REASONS = [
  'Need to change learning resource / thesis book',
  'Schedule / date of use changed',
  'Found the reference material elsewhere',
  'Requested by mistake',
  'Others',
];

const EQUIPMENT_REASONS = [
  'Need to change equipment / model / quantity',
  'Room / location or subject schedule changed',
  'Endorsing professor / event details changed',
  'Requested by mistake',
  'Others',
];

export default function CancellationReasonModal({
  request,
  onClose,
  onConfirm,
  isSubmitting = false,
}) {
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [errorText, setErrorText] = useState('');

  if (!request) return null;

  const isEquipment = (request?.type || '').toLowerCase() === 'equipment';
  const options = isEquipment ? EQUIPMENT_REASONS : RESOURCE_REASONS;
  const itemName = isEquipment
    ? request?.model_name || request?.equipment_name || 'Equipment'
    : request?.title || 'Learning Resource';

  const isOthersSelected = selectedReason === 'Others';
  const isFormValid =
    Boolean(selectedReason) &&
    (!isOthersSelected || customReason.trim().length > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!selectedReason) {
      setErrorText('Please select a cancellation reason.');
      return;
    }

    if (isOthersSelected && !customReason.trim()) {
      setErrorText('Please enter your reason for cancellation.');
      return;
    }

    setErrorText('');
    const finalReason = isOthersSelected ? customReason.trim() : selectedReason;
    await onConfirm(finalReason);
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancellation-modal-title"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="bg-white rounded-2xl border border-[#d3d3d3] max-w-lg w-full shadow-2xl overflow-hidden p-6 relative animate-in fade-in zoom-in-95 duration-200 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3
              id="cancellation-modal-title"
              className="text-lg font-bold text-[#550000] m-0"
            >
              Cancel Request
            </h3>
            <p className="text-xs text-[#666666] mt-1 m-0">
              Select why you want to cancel request{' '}
              <strong className="text-[#222222]">{request.req_id}</strong> (
              <span className="italic">{itemName}</span>).
            </p>
          </div>
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
              isEquipment
                ? 'bg-[#550000]/10 text-[#550000] border-[#550000]/20'
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}
          >
            {isEquipment ? 'Equipment' : 'Resource'}
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#550000] mb-2">
              Reason for Cancellation
            </label>
            <div className="space-y-2">
              {options.map((option) => {
                const isSelected = selectedReason === option;
                return (
                  <label
                    key={option}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-sm cursor-pointer transition-all ${
                      isSelected
                        ? 'border-red-400 bg-red-50/40 text-[#222222] shadow-xs'
                        : 'border-[#e5e0e0] hover:border-gray-300 hover:bg-gray-50/60 text-[#444444]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancellationReason"
                      value={option}
                      checked={isSelected}
                      disabled={isSubmitting}
                      onChange={() => {
                        setSelectedReason(option);
                        setErrorText('');
                      }}
                      className="accent-red-600 w-4 h-4 cursor-pointer shrink-0"
                    />
                    <span className="font-medium text-xs sm:text-sm">
                      {option}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Custom Reason Textarea if "Others" selected */}
          {isOthersSelected && (
            <div className="pt-1">
              <label
                htmlFor="custom-cancellation-reason"
                className="block text-xs font-semibold text-[#550000] mb-1.5"
              >
                Please specify your cancellation reason{' '}
                <span className="text-red-600">*</span>
              </label>
              <textarea
                id="custom-cancellation-reason"
                rows={3}
                value={customReason}
                disabled={isSubmitting}
                onChange={(e) => {
                  setCustomReason(e.target.value);
                  if (errorText) setErrorText('');
                }}
                placeholder="Type your cancellation reason here..."
                className="w-full rounded-xl border border-[#d3d3d3] p-3 text-sm text-[#222222] focus:border-red-500 focus:ring-2 focus:ring-red-200 focus:outline-none transition-all placeholder:text-gray-400"
                autoFocus
              />
            </div>
          )}

          {/* Validation error message */}
          {errorText && (
            <p className="text-xs text-red-600 font-medium m-0">{errorText}</p>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#f0f0f0]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#222222] bg-white hover:bg-gray-100 border border-[#d3d3d3] transition-colors cursor-pointer disabled:opacity-50"
            >
              Keep Request
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isFormValid}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Cancelling...</span>
                </>
              ) : (
                'Confirm Cancellation'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
