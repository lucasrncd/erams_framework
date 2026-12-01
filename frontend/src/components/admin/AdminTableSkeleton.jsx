/**
 * AdminTableSkeleton Component
 *
 * All-gray animated table skeleton matching SelectItem.jsx (ResourcesTableSkeleton).
 * Uses soft neutral gray tones (#f0eded, #e8e4e4, #d8d4d4) with zero dark maroon header flash.
 */
function SkeletonCell({ variant = 'text', align = 'left' }) {
  const alignCenter = align === 'center' ? 'mx-auto' : '';

  switch (variant) {
    case 'code':
      return <div className={`h-4 w-20 bg-[#e8e4e4] rounded ${alignCenter}`} />;
    case 'twoLine':
      return (
        <div>
          <div className={`h-4 w-11/12 bg-[#e8e4e4] rounded mb-2 ${alignCenter}`} />
          <div className={`h-3 w-1/2 bg-[#f0eded] rounded ${alignCenter}`} />
        </div>
      );
    case 'dateTime':
      return (
        <div>
          <div className={`h-3.5 w-24 bg-[#e8e4e4] rounded mb-1.5 ${alignCenter}`} />
          <div className={`h-3 w-16 bg-[#f0eded] rounded ${alignCenter}`} />
        </div>
      );
    case 'badge':
      return <div className="h-6 w-24 bg-[#f0eded] rounded-full mx-auto" />;
    case 'actions':
      return (
        <div className="flex items-center justify-center gap-2">
          <div className="h-7 w-16 bg-[#e8e4e4] rounded-full" />
          <div className="h-7 w-16 bg-[#f0eded] rounded-full" />
        </div>
      );
    case 'singleAction':
      return <div className="h-7 w-20 bg-[#e8e4e4] rounded-full mx-auto" />;
    default:
      return <div className={`h-4 w-28 bg-[#e8e4e4] rounded ${alignCenter}`} />;
  }
}

export default function AdminTableSkeleton({
  columns = 7,
  rows = 8,
  connectedToTabs = false,
  className = '',
}) {
  const normalizedColumns = Array.isArray(columns)
    ? columns
    : Array.from({ length: Number(columns) || 7 }, (_, idx) => ({
        key: `col-${idx}`,
        headerWidth: 'w-20',
        align: idx >= (Number(columns) || 7) - 2 ? 'center' : 'left',
        variant: idx === 0 ? 'code' : idx >= (Number(columns) || 7) - 1 ? 'actions' : 'twoLine',
      }));

  const cardRounding = connectedToTabs
    ? 'rounded-b-2xl rounded-tr-2xl'
    : 'rounded-2xl';

  return (
    <div
      role="status"
      aria-label="Loading table data"
      className={`bg-white ${cardRounding} border border-[#d3d3d3] shadow-xs overflow-hidden mb-8 animate-pulse ${className}`}
    >
      <span className="sr-only">Loading...</span>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#f0eded] border-b border-[#e2dede]">
              {normalizedColumns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  className={`py-4 px-4 ${col.align === 'center' ? 'text-center' : ''} ${col.thClass || ''}`}
                >
                  <div
                    className={`h-3.5 ${col.headerWidth || 'w-20'} bg-[#d8d4d4] rounded ${
                      col.align === 'center' ? 'mx-auto' : ''
                    }`}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0f0]">
            {Array.from({ length: rows }).map((_, rowIdx) => (
              <tr key={`admin-skel-row-${rowIdx}`} className="bg-white">
                {normalizedColumns.map((col, colIdx) => (
                  <td
                    key={`${rowIdx}-${col.key || colIdx}`}
                    className={`py-4 px-4 ${col.align === 'center' ? 'text-center' : ''} ${col.tdClass || ''}`}
                  >
                    <SkeletonCell variant={col.variant} align={col.align} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
