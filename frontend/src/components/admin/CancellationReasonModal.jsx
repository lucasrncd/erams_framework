import { notifyError } from '../../services/adminNotifications';
import { useEffect, useRef, useState } from 'react';

export default function CancellationReasonModal({ onClose, onConfirm }) {
  const dialog = useRef(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (saving || !reason.trim()) return;
    setSaving(true);
    try {
      await onConfirm(reason.trim());
    } catch (failure) {
      notifyError(failure.message || 'Failed to cancel the request. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} aria-labelledby="cancellation-title"
      onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl bg-white p-6 shadow-xl backdrop:bg-black/50">
      <form onSubmit={submit}>
        <h2 id="cancellation-title" className="mb-5 text-xl font-bold text-[#350003]">Cancel request</h2>
        <label htmlFor="cancellation-reason" className="block text-sm font-semibold text-gray-800 mb-2">Reason (required)</label>
        <textarea id="cancellation-reason" autoFocus required rows={4} value={reason} disabled={saving}
          onChange={(event) => setReason(event.target.value)}
          className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:outline-2 focus:outline-[#550000]" />
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" disabled={saving} onClick={onClose}
            className="rounded-lg border border-sky-700 bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:opacity-50">Keep request</button>
          <button type="submit" disabled={saving || !reason.trim()}
            className="rounded-lg bg-[#550000] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {saving ? 'Saving…' : 'Confirm cancellation'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
