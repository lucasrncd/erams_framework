/**
 * AdminPaginationFooter Component
 *
 * Standardized table pagination bar matching EditCatalog.jsx.
 */
export default function AdminPaginationFooter({
  currentPage,
  totalPages,
  totalRecords,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  idPrefix = 'admin',
}) {
  return (
    <div className="border-t border-[#f0f0f0] bg-white px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 select-none">
      {/* Left: Page Position & Records Count */}
      <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#444444]">
        <span className="font-medium">
          Page <strong className="text-[#550000] font-bold">{currentPage}</strong> of{' '}
          <strong className="text-[#222222] font-bold">{totalPages}</strong>
        </span>
        <span className="text-[#d3d3d3]">•</span>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#f7f3f3] text-[#666666] border border-[#d3d3d3]">
          {String(totalRecords).padStart(3, '0')} records
        </span>
      </div>

      {/* Right: Page Size, Jump Selector & Prev/Next */}
      <div className="flex flex-wrap items-center gap-3">
        {onItemsPerPageChange && (
          <div className="flex items-center gap-1.5 text-xs text-[#666666]">
            <label htmlFor={`${idPrefix}-items-per-page`} className="font-medium hidden sm:inline">
              Show:
            </label>
            <select
              id={`${idPrefix}-items-per-page`}
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
              className="border border-[#d3d3d3] hover:border-[#550000] rounded-full px-2.5 py-1 bg-white text-xs font-semibold text-[#222222] focus:outline-none cursor-pointer"
              aria-label="Items per page"
            >
              <option value={5}>5 rows</option>
              <option value={10}>10 rows</option>
              <option value={15}>15 rows</option>
              <option value={20}>20 rows</option>
            </select>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-[#666666]">
          <label htmlFor={`${idPrefix}-page-select`} className="font-medium hidden sm:inline">
            Go to:
          </label>
          <select
            id={`${idPrefix}-page-select`}
            value={currentPage}
            onChange={(e) => onPageChange(Number(e.target.value))}
            className="border border-[#d3d3d3] hover:border-[#550000] rounded-full px-3 py-1 bg-white text-xs font-semibold text-[#222222] focus:outline-none cursor-pointer"
            aria-label="Jump to page"
          >
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <option key={pageNum} value={pageNum}>
                Page {pageNum}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            currentPage <= 1
              ? 'border-[#d3d3d3] text-[#aaaaaa] cursor-not-allowed opacity-50'
              : 'border-[#550000] text-[#550000] hover:bg-[#550000]/10 cursor-pointer shadow-2xs'
          }`}
          aria-label="Previous page"
        >
          ← Prev
        </button>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
            currentPage >= totalPages
              ? 'bg-[#e8e4e4] text-[#aaaaaa] cursor-not-allowed opacity-60'
              : 'bg-[#550000] hover:bg-[#3a0000] text-white shadow-xs cursor-pointer'
          }`}
          aria-label="Next page"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
