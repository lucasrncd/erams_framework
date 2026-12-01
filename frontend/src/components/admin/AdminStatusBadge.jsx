/**
 * AdminStatusBadge Component
 *
 * Color-coded status pill badge aligned with User Requests tab (MyRequests.jsx).
 */
export default function AdminStatusBadge({ status }) {
  const norm = String(status || '').toLowerCase().trim();

  switch (norm) {
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          Pending
        </span>
      );

    case 'approved':
      return (
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Approved
        </span>
      );

    case 'ready-to-claim':
    case 'ready to claim':
    case 'ready_to_claim':
      return (
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Ready-To-Claim
        </span>
      );

    case 'borrowed':
    case 'claimed':
      return (
        <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          {norm === 'claimed' ? 'Claimed' : 'Borrowed'}
        </span>
      );

    case 'return pending':
    case 'return_pending':
    case 'request pending':
      return (
        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-300 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Return Pending
        </span>
      );

    case 'returned':
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 border border-gray-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
          Returned
        </span>
      );

    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          Cancelled
        </span>
      );

    case 'rejected':
      return (
        <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          Rejected
        </span>
      );

    case 'archived':
      return (
        <span className="inline-flex items-center gap-1.5 bg-stone-100 text-stone-700 border border-stone-300 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-stone-500" />
          Archived
        </span>
      );

    default:
      return (
        <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 border border-gray-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
          {status || 'Unknown'}
        </span>
      );
  }
}
