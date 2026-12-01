/**
 * AdminDashboardSkeleton Component
 *
 * Dashboard-shaped all-gray skeleton matching Dashboard.jsx's exact layout:
 * - Left column: 2x3 KPI statistic cards + Item Demand donut chart panel
 * - Right column: Request Report bar chart panel + Requestor's Report panel
 * Uses soft neutral gray tones (#f0eded, #e8e4e4, #d8d4d4) with zero solid maroon flashes.
 */
export default function AdminDashboardSkeleton() {
  const barHeights = ['h-28', 'h-16', 'h-24', 'h-12', 'h-36', 'h-14', 'h-20', 'h-10'];

  return (
    <div
      role="status"
      aria-label="Loading admin dashboard"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse"
    >
      <span className="sr-only">Loading dashboard statistics...</span>

      {/* LEFT COLUMN (5 cols): 2x3 KPI Grid + Demand Donut Card */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={`dash-kpi-skel-${idx}`}
              className="bg-white rounded-2xl p-4 shadow-sm border border-[#d3d3d3] flex flex-col justify-between min-h-[115px]"
            >
              <div className="h-3 w-20 bg-[#e8e4e4] rounded" />
              <div className="h-10 w-12 bg-[#d8d4d4] rounded-lg my-1" />
              <div className="h-2.5 w-14 bg-[#f0eded] rounded" />
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#d3d3d3] flex-1 flex flex-col justify-between min-h-[360px]">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="h-5 w-5 rounded-full bg-[#d8d4d4]" />
              <div className="h-4 w-36 bg-[#d8d4d4] rounded" />
            </div>
            <div className="h-3 w-44 bg-[#f0eded] rounded mb-6" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 my-auto">
            <div className="relative w-44 h-44 flex-shrink-0 rounded-full border-[16px] border-[#e8e4e4] flex flex-col items-center justify-center gap-2">
              <div className="h-2.5 w-16 bg-[#f0eded] rounded" />
              <div className="h-6 w-10 bg-[#d8d4d4] rounded" />
            </div>

            <div className="w-full flex-1 flex flex-col gap-3.5">
              <div className="flex items-center justify-between border-b border-[#f0eded] pb-2">
                <div className="h-3 w-16 bg-[#d8d4d4] rounded" />
                <div className="h-3 w-12 bg-[#d8d4d4] rounded" />
              </div>
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={`dash-demand-row-${idx}`} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#d8d4d4] shrink-0" />
                    <div className="h-3 w-3/4 bg-[#e8e4e4] rounded" />
                  </div>
                  <div className="h-3 w-6 bg-[#f0eded] rounded shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN (7 cols): Request Report + Requestor's Report */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#d3d3d3] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded bg-[#d8d4d4]" />
              <div className="h-4 w-32 bg-[#d8d4d4] rounded" />
            </div>
            <div className="flex items-center gap-1.5 bg-[#f0eded] p-1 rounded-lg">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={`dash-filter-pill-${idx}`} className="h-6 w-16 bg-[#e8e4e4] rounded-md" />
              ))}
            </div>
          </div>

          <div className="h-3 w-72 max-w-full bg-[#f0eded] rounded mb-6" />

          <div className="pt-2 pb-1 px-2">
            <div className="h-48 w-full border-b border-[#e8e4e4] flex items-end justify-around gap-2 px-2">
              {barHeights.map((heightClass, idx) => (
                <div key={`dash-bar-${idx}`} className="flex-1 flex flex-col items-center justify-end h-full">
                  <div className={`w-full max-w-14 ${heightClass} bg-[#e8e4e4] rounded-t-2xl`} />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-around gap-2 px-2 mt-3">
              {barHeights.map((_, idx) => (
                <div key={`dash-xlabel-${idx}`} className="flex-1 flex justify-center">
                  <div className="h-3 w-12 bg-[#f0eded] rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#d3d3d3] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-5 w-5 rounded bg-[#d8d4d4]" />
            <div className="h-4 w-36 bg-[#d8d4d4] rounded" />
          </div>
          <div className="h-3 w-64 max-w-full bg-[#f0eded] rounded mb-5" />

          <div className="flex flex-col gap-4 mb-6">
            {['w-4/5', 'w-3/5', 'w-2/5'].map((widthClass, idx) => (
              <div key={`dash-req-row-${idx}`} className="flex items-center gap-3">
                <div className="h-3.5 w-24 bg-[#e8e4e4] rounded shrink-0" />
                <div className="flex-1 h-3.5 bg-[#f0eded] rounded-full overflow-hidden">
                  <div className={`h-full ${widthClass} bg-[#d8d4d4] rounded-full`} />
                </div>
                <div className="h-3.5 w-16 bg-[#e8e4e4] rounded shrink-0" />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 border-t border-[#f0eded] pt-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={`dash-legend-${idx}`} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#d8d4d4]" />
                <div className="h-2.5 w-24 bg-[#f0eded] rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
