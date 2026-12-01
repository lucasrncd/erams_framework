/**
 * AdminOfflineIndicator Component
 *
 * Replicates the exact Backend Offline Indicator markup from EditCatalog.jsx.
 * Displayed whenever the backend server is unreachable or API requests fail.
 */
export default function AdminOfflineIndicator({
  message = 'Cannot retrieve data. Server connection offline.',
}) {
  return (
    <div className="flex justify-center items-center py-20" role="alert">
      <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm font-semibold shadow-xs">
        <span>⚠️ {message}</span>
      </div>
    </div>
  );
}
