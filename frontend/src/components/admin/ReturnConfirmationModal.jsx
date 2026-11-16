import { useEffect, useRef, useState } from 'react';
import { notifyError } from '../../services/adminNotifications';

export default function ReturnConfirmationModal({ onClose, onConfirm }) {
  const dialog = useRef(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const confirm = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onConfirm();
    } catch (failure) {
      notifyError(failure.message || 'Failed to mark the request as returned. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} aria-labelledby="return-confirmation-title"
      onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl bg-white p-6 shadow-xl backdrop:bg-black/50">
      <h2 id="return-confirmation-title" className="mb-3 text-xl font-bold text-[#350003]">Confirm returned item</h2>
      <p className="text-sm leading-6 text-gray-700">
        Confirm that the requested item has actually been returned before saving this status.
      </p>
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" disabled={saving} onClick={onClose}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">
          Keep Borrowed
        </button>
        <button type="button" disabled={saving} onClick={confirm}
          className="rounded-lg bg-[#550000] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3f0000] disabled:opacity-50">
          {saving ? 'Saving…' : 'Confirm Returned'}
        </button>
      </div>
    </dialog>
  );
}
