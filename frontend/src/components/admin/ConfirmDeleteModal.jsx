import React, { useEffect } from "react";

/**
 * ConfirmDeleteModal Component
 *
 * Reusable secondary confirmation pop-up card for deletions.
 * Rendered at z-[60] above existing modals.
 */
export default function ConfirmDeleteModal({
  isOpen,
  itemName = "this item",
  itemType = "item",
  onClose,
  onConfirm,
  isDeleting = false,
}) {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, isDeleting]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[60] animate-fade-in"
      onClick={() => {
        if (!isDeleting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
    >
      <div
        className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-md w-full p-6 sm:p-7 text-center animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warning Icon Pod */}
        <div className="mx-auto w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 mb-4 shadow-inner">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        {/* Title */}
        <h3
          id="confirm-delete-title"
          className="text-xl font-bold text-[#550000] mb-2"
        >
          Confirm Removal
        </h3>

        {/* Message */}
        <p className="text-sm text-[#555555] leading-relaxed mb-6">
          Are you sure you want to permanently remove{" "}
          <span className="font-bold text-[#111111]">"{itemName}"</span> from the
          database? This action cannot be undone.
        </p>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="border border-[#d3d3d3] text-[#444444] hover:bg-neutral-100 px-5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-full text-xs transition-all shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            {isDeleting ? (
              <>
                <svg
                  className="animate-spin h-3.5 w-3.5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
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
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                <span>Removing…</span>
              </>
            ) : (
              <span>Yes, Remove</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
