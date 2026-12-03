/**
 * AdminStatusBadge Component
 *
 * Color-coded status pill badge for Admin tables and modals.
 */
export default function AdminStatusBadge({ status, solid = false }) {
  const norm = String(status || '').toLowerCase().trim();
  const baseClass =
    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap border';

  switch (norm) {
    case 'pending':
      return (
        <span className={`${baseClass} bg-amber-50 text-amber-700 border-amber-200`}>
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          Pending
        </span>
      );

    case 'approved':
      return (
        <span className={`${baseClass} bg-emerald-50 text-emerald-700 border-emerald-200`}>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Approved
        </span>
      );

    case 'ready-to-claim':
    case 'ready to claim':
    case 'ready_to_claim':
      return (
        <span className={`${baseClass} bg-emerald-50 text-emerald-700 border-emerald-200`}>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Ready-To-Claim
        </span>
      );

    case 'borrowed':
    case 'claimed':
      return (
        <span className={`${baseClass} bg-blue-50 text-blue-700 border-blue-200`}>
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          {norm === 'claimed' ? 'Claimed' : 'Borrowed'}
        </span>
      );

    case 'return pending':
    case 'return_pending':
    case 'request pending':
      return (
        <span className={`${baseClass} bg-amber-50 text-amber-800 border-amber-300`}>
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          Return Pending
        </span>
      );

    case 'returned':
    case 'completed':
      return (
        <span className={`${baseClass} bg-gray-100 text-gray-700 border-gray-200`}>
          <span className="w-2 h-2 rounded-full bg-gray-500" />
          Returned
        </span>
      );

    case 'cancelled':
      return (
        <span className={`${baseClass} bg-red-50 text-red-700 border-red-200`}>
          <span className="w-2 h-2 rounded-full bg-red-500" />
          Cancelled
        </span>
      );

    case 'rejected':
      return (
        <span
          className={`${baseClass} ${
            solid
              ? 'bg-[#550000] text-white border-[#550000]'
              : 'bg-[#550000]/10 text-[#550000] border-[#550000]/30'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${solid ? 'bg-white' : 'bg-[#550000]'}`} />
          Rejected
        </span>
      );

    case 'archived':
      return (
        <span className={`${baseClass} bg-stone-100 text-stone-700 border-stone-300`}>
          <span className="w-2 h-2 rounded-full bg-stone-500" />
          Archived
        </span>
      );

    default:
      return (
        <span className={`${baseClass} bg-gray-100 text-gray-700 border-gray-200`}>
          <span className="w-2 h-2 rounded-full bg-gray-400" />
          {status || 'Unknown'}
        </span>
      );
  }
}
