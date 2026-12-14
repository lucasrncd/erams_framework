/**
 * StatusFolderTabs Component
 *
 * Physical folder-organizer tabs sitting flush on top of the table container.
 * Active tab connects seamlessly into the maroon table header below.
 */
export default function StatusFolderTabs({
  tabs = [],
  activeTab,
  onSelectTab,
  disabled = false,
}) {
  return (
    <div
      role="tablist"
      aria-label="Filter requests by status"
      className="flex min-w-0 flex-wrap items-end gap-2 px-0 -mb-px relative z-10"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => onSelectTab(tab.value)}
            className={`inline-flex items-center gap-2 rounded-t-xl border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap text-xs sm:text-sm ${
              isActive
                ? 'border-b-0 border-[#550000] bg-[#550000] text-white font-bold px-3 py-2.5 pb-[11px] shadow-xs'
                : 'border-[#d3d3d3] bg-[#eae5e5] hover:bg-[#f7f3f3] text-[#444444] font-semibold px-3 py-2'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none ${
                isActive
                  ? 'bg-white/20 text-white'
                  : 'bg-[#d8d2d2] text-[#444444]'
              }`}
            >
              {tab.count ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}
