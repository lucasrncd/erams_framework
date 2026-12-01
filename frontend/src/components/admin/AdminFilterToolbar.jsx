function IconSearch({ className = 'w-4 h-4 text-[#999999]' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconClose({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * AdminFilterToolbar Component
 *
 * Shared filter + right-aligned search bar toolbar aligned with EditCatalog.jsx.
 * Left side: context-specific filter dropdowns + Sort dropdown + Clear Filter pill button.
 * Right side: rounded search input with clear button.
 */
export default function AdminFilterToolbar({
  filters = [],
  sortOptions = [],
  sortValue = '',
  onSortChange,
  hasActiveFilters = false,
  onClearFilters,
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  searchAriaLabel = 'Search',
  searchInputId = 'admin-search-input',
  sortSelectId = 'admin-sort-select',
  disabled = false,
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#d3d3d3] p-3.5 sm:p-4 shadow-sm mb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* LEFT SIDE: Filter Dropdowns + Sort + Clear Filter */}
        <div className="flex flex-wrap items-center gap-3">
          {filters.map((filter) => (
            <div key={filter.id} className="flex items-center gap-1.5 text-xs text-[#666666]">
              <label htmlFor={filter.id} className="font-medium whitespace-nowrap">
                {filter.label}:
              </label>
              <select
                id={filter.id}
                value={filter.value}
                disabled={disabled}
                onChange={(e) => filter.onChange?.(e.target.value)}
                className={`rounded-full border px-3 py-1.5 text-xs bg-white text-[#222222] focus:border-[#550000] focus:outline-none cursor-pointer transition-colors disabled:opacity-50 ${
                  filter.maxWidthClass || ''
                } ${
                  filter.isActive
                    ? 'border-[#550000] text-[#550000] font-semibold'
                    : 'border-[#d3d3d3]'
                }`}
              >
                {(filter.options || []).map((opt) => {
                  const optionValue = typeof opt === 'object' ? opt.value : opt;
                  const optionLabel = typeof opt === 'object' ? opt.label : opt;
                  return (
                    <option key={optionValue} value={optionValue}>
                      {optionLabel}
                    </option>
                  );
                })}
              </select>
            </div>
          ))}

          {sortOptions.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-[#666666]">
              <label htmlFor={sortSelectId} className="font-medium whitespace-nowrap">
                Sort By:
              </label>
              <select
                id={sortSelectId}
                value={sortValue}
                disabled={disabled}
                onChange={(e) => onSortChange?.(e.target.value)}
                className="rounded-full border border-[#d3d3d3] px-3 py-1.5 text-xs bg-white text-[#222222] focus:border-[#550000] focus:outline-none cursor-pointer transition-colors disabled:opacity-50"
              >
                {sortOptions.map((opt) => {
                  const optionValue = typeof opt === 'object' ? opt.value : opt;
                  const optionLabel = typeof opt === 'object' ? opt.label : opt;
                  return (
                    <option key={optionValue} value={optionValue}>
                      {optionLabel}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              disabled={disabled || !hasActiveFilters}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all whitespace-nowrap ${
                hasActiveFilters && !disabled
                  ? 'bg-white border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white cursor-pointer shadow-2xs'
                  : 'bg-[#f7f3f3] border-[#d3d3d3] text-[#999999] cursor-not-allowed opacity-70'
              }`}
              title="Reset all filters and search"
            >
              Clear Filter
            </button>
          )}
        </div>

        {/* RIGHT SIDE: Rounded Search Bar */}
        <div className="relative w-full sm:w-72 shrink-0">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
            <IconSearch />
          </div>
          <input
            id={searchInputId}
            type="text"
            disabled={disabled}
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchAriaLabel}
            className="w-full border border-[#d3d3d3] rounded-full pl-9 pr-8 py-1.5 text-xs bg-white text-[#222222] placeholder-[#999999] focus:ring-1 focus:ring-[#550000] focus:border-[#550000] focus:outline-none transition-all disabled:opacity-50"
          />
          {searchValue && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSearchChange?.('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#550000] cursor-pointer p-0.5 transition-colors"
              aria-label="Clear search text"
            >
              <IconClose />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
