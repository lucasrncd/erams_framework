import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminOfflineIndicator from '../../components/admin/AdminOfflineIndicator';
import AdminTableSkeleton from '../../components/admin/AdminTableSkeleton';
import {
  isBackendConnectionError,
  REQUEST_TABLE_SKELETON_COLUMNS,
} from '../../components/admin/adminRequestHelpers';
import { notifyError } from '../../services/adminNotifications';
import { fetchDashboardStats, fetchEquipmentUsage, fetchRequestors } from '../../services/api';

/* ── Inline SVG Icons ── */
function IconBook() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function IconEquipment() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

function IconBarChart() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  );
}

function IconPieChart() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );
}

function IconListFilter() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="15" y2="12" />
      <line x1="3" y1="18" x2="9" y2="18" />
    </svg>
  );
}

export default function Dashboard() {
  const [activeToggle, setActiveToggle] = useState('resource');
  const [timeFilter, setTimeFilter] = useState('24 Hours');

  const [dashboardData, setDashboardData] = useState({ kpis: {}, requestReport: [], typeCounts: {} });
  const [itemDemandData, setItemDemandData] = useState([]);
  const [requestorsData, setRequestorsData] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isBackendOff, setIsBackendOff] = useState(false);
  const [periodicReport, setPeriodicReport] = useState([]);
  const [reportLoading, setReportLoading] = useState(true);
  const [reportError, setReportError] = useState('');

  const handleToggleSwitch = (nextToggle) => {
    if (nextToggle === activeToggle) return;
    setActiveToggle(nextToggle);
    setLoading(true);
    setReportLoading(true);
    setIsBackendOff(false);
    setErrorMessage('');
    setReportError('');
  };

  const handleTimeFilterChange = (nextFilter) => {
    if (nextFilter === timeFilter) return;
    setTimeFilter(nextFilter);
    setReportLoading(true);
    setReportError('');
  };

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [stats, usage, requestors] = await Promise.all([
          fetchDashboardStats(activeToggle, 'all'),
          fetchEquipmentUsage(activeToggle, 'all'),
          fetchRequestors(3, activeToggle, 'all'),
        ]);
        if (!active) return;
        setDashboardData(stats?.data?.data || { kpis: {}, requestReport: [], typeCounts: {} });
        setItemDemandData(Array.isArray(usage?.data?.data) ? usage.data.data : []);
        setRequestorsData(Array.isArray(requestors?.data?.data) ? requestors.data.data : []);
        setIsBackendOff(false);
        setErrorMessage('');
      } catch (error) {
        if (!active) return;
        if (isBackendConnectionError(error)) {
          setIsBackendOff(true);
        } else {
          const message = error?.message || 'Failed to load dashboard statistics.';
          setErrorMessage(message);
          notifyError(message);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => { active = false; };
  }, [activeToggle]);

  useEffect(() => {
    let active = true;
    const range = { '24 Hours': '24h', '3 Days': '3d', '1 Week': '1w', '30 Days': '1m', 'All Time': 'all' }[timeFilter];
    const loadReport = async () => {
      try {
        const response = await fetchDashboardStats(activeToggle, range);
        if (!active) return;
        const rows = response?.data?.data?.requestReport;
        setPeriodicReport(Array.isArray(rows) ? rows : []);
        setReportError('');
      } catch (error) {
        if (!active) return;
        if (isBackendConnectionError(error)) {
          setIsBackendOff(true);
        } else {
          const message = error?.message || 'Failed to load request report.';
          setReportError(message);
          notifyError(message);
        }
      } finally {
        if (active) setReportLoading(false);
      }
    };
    loadReport();
    return () => { active = false; };
  }, [activeToggle, timeFilter]);

  const kpis = dashboardData.kpis || {};
  const kpiData = [
    { label: 'TOTAL REQUEST', value: kpis.total || 0 },
    { label: 'PENDING', value: kpis.pending || 0 },
    { label: 'READY-TO-CLAIM', value: kpis.rtc || 0 },
    { label: 'BORROWED', value: kpis.borrowed || 0 },
    { label: 'RETURNED', value: kpis.returned || 0 },
    { label: 'CANCELLED', value: kpis.cancelled || 0 },
  ];

  // Vertical Bar Chart Data (Thicker Bars)
  const requestReportData = periodicReport
    .filter((row) => row.status !== 'Not Processed')
    .map((row) => ({ label: row.status, count: row.count }));
  const maxRequestCount = Math.max(...requestReportData.map((row) => row.count), 1);
  const requestChartStep = Math.max(1, Math.ceil(maxRequestCount / 5));
  const requestChartMaximum = requestChartStep * 5;
  const chartColors = ['#14b8a6', '#f59e0b', '#3b82f6', '#6366f1', '#ec4899', '#cbd5e1'];
  const requestorLabels = [...new Set(requestorsData.flatMap((person) => (person.items || []).map((item) => item.label)))].sort();
  const requestorColors = Object.fromEntries(requestorLabels.map((label, index) => [label, chartColors[index % chartColors.length]]));
  const maxRequestorCount = Math.max(...requestorsData.map((person) => person.total), 1);
  const totalItemDemand = itemDemandData.reduce((sum, row) => sum + Number(row.value || 0), 0);

  return (
    <div className="min-h-screen bg-[#f7f3f3] flex font-sans antialiased text-[#222222]">
      {/* Sidebar Navigation */}
      <AdminSidebar />

      {/* Main Content Viewport */}
      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        {/* ── 1. Top Header Box (Aligned with EditCatalog.jsx) ── */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#222222]">
              Admin Dashboard
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              Equipment &amp; Resource Requests Overview
            </p>
          </div>

          {/* Toggle Capsule: Resources vs Equipment */}
          <div className="bg-[#e8e4e4] p-1 rounded-full flex items-center gap-1 border border-[#d3d3d3]">
            <button
              type="button"
              onClick={() => handleToggleSwitch('resource')}
              aria-pressed={activeToggle === 'resource'}
              className={
                activeToggle === 'resource'
                  ? 'bg-[#550000] text-white font-semibold px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-all'
                  : 'text-[#666666] hover:text-[#222222] px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer'
              }
            >
              <IconBook />
              <span>Resources</span>
              <span
                className={
                  activeToggle === 'resource'
                    ? 'bg-white/20 text-white rounded-full px-2 py-0.5 text-xs font-bold'
                    : 'bg-[#d3d3d3] text-[#555555] rounded-full px-2 py-0.5 text-xs font-bold'
                }
              >
                {isBackendOff ? 0 : dashboardData.typeCounts?.resource ?? 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleSwitch('equipment')}
              aria-pressed={activeToggle === 'equipment'}
              className={
                activeToggle === 'equipment'
                  ? 'bg-[#550000] text-white font-semibold px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-all'
                  : 'text-[#666666] hover:text-[#222222] px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer'
              }
            >
              <IconEquipment />
              <span>Equipment</span>
              <span
                className={
                  activeToggle === 'equipment'
                    ? 'bg-white/20 text-white rounded-full px-2 py-0.5 text-xs font-bold'
                    : 'bg-[#d3d3d3] text-[#555555] rounded-full px-2 py-0.5 text-xs font-bold'
                }
              >
                {isBackendOff ? 0 : dashboardData.typeCounts?.equipment ?? 0}
              </span>
            </button>
          </div>
        </div>

        {/* ── 2. Offline / Loading Skeleton / Dashboard Content ── */}
        {isBackendOff ? (
          <AdminOfflineIndicator
            message={`Cannot retrieve ${activeToggle === 'equipment' ? 'equipment' : 'learning resource'} dashboard statistics. Server connection offline.`}
          />
        ) : loading ? (
          <AdminTableSkeleton columns={REQUEST_TABLE_SKELETON_COLUMNS} rows={8} />
        ) : (
          <>
            {errorMessage && (
              <div
                role="alert"
                className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
              >
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* LEFT COLUMN (5 cols): 2x3 KPI Grid + Demand Pie Chart */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                {/* 2x3 KPI Grid */}
                <div className="grid grid-cols-3 gap-4">
                  {kpiData.map((card, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl p-4 shadow-sm border border-[#d3d3d3] border-l-4 border-l-[#550000] flex flex-col justify-between min-h-[115px]"
                    >
                      <span className="text-[10px] sm:text-[11px] font-extrabold text-gray-900 uppercase tracking-tight">
                        {card.label}
                      </span>
                      <span className="text-4xl sm:text-5xl font-black text-[#350003] leading-none my-1">
                        {card.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Demand Pie Chart Card */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#d3d3d3] flex-1 flex flex-col justify-between min-h-[360px]">
                  <div className="flex items-center gap-2.5 mb-6">
                    <span className="text-[#350003]">
                      <IconPieChart />
                    </span>
                    <h2 className="text-base font-bold text-[#350003]">
                      {activeToggle === 'equipment' ? 'Equipment Demand' : 'Resource Demand'}
                    </h2>
                  </div>

                  <p className="text-xs text-gray-600 mb-4">Cancelled requests excluded.</p>
                  {itemDemandData.length === 0 && <p className="text-sm text-gray-500 mb-4">No demand recorded.</p>}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    {/* Donut Graphic */}
                    <div className="relative w-44 h-44 flex-shrink-0 flex items-center justify-center">
                      <svg role="img" aria-label={`Item demand: ${totalItemDemand} ${activeToggle === 'equipment' ? 'units requested' : 'resource requests'}`} className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4" />
                        {itemDemandData.map((row, index) => {
                          const percentage = totalItemDemand
                            ? (row.value / totalItemDemand) * 100
                            : 0;
                          const offset = itemDemandData
                            .slice(0, index)
                            .reduce((sum, item) => sum + (totalItemDemand ? (item.value / totalItemDemand) * 100 : 0), 0);
                          return (
                            <circle
                              key={row.label}
                              cx="18"
                              cy="18"
                              r="15.915"
                              fill="transparent"
                              stroke={chartColors[index % chartColors.length]}
                              strokeWidth="4"
                              strokeDasharray={`${percentage} ${100 - percentage}`}
                              strokeDashoffset={`-${offset}`}
                            >
                              <title>{`${row.label}: ${row.value} (${percentage.toFixed(1)}%)`}</title>
                            </circle>
                          );
                        })}
                      </svg>
                      <div className="absolute flex flex-col items-center justify-center text-center">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Requested</span>
                        <span className="text-2xl font-black text-[#350003] leading-none">{totalItemDemand}</span>
                      </div>
                    </div>

                    {/* Table Breakdown */}
                    <div className="w-full flex-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-900 border-b border-gray-100 pb-2 mb-3">
                        <span>{activeToggle === 'equipment' ? 'Equipment' : 'Resource'}</span>
                        <span>{activeToggle === 'equipment' ? 'Units' : 'Requests'}</span>
                      </div>
                      <div className="flex flex-col gap-3">
                        {itemDemandData.map((row, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: chartColors[idx % chartColors.length] }} />
                              <span className="font-extrabold text-gray-900 text-[11px] truncate">{row.label}</span>
                            </div>
                            <span className="font-bold text-gray-800 text-xs">{row.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN (7 cols): Request Report + Requestor's Report */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                {/* Request Report (Thicker Vertical Bar Chart) */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#d3d3d3] flex flex-col justify-between">
                  <div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                      <div className="flex items-center gap-2">
                        <span className="text-[#350003]">
                          <IconBarChart />
                        </span>
                        <h2 className="text-base font-bold text-[#350003]">
                          Request Report
                        </h2>
                      </div>
                      <div className="flex items-center gap-1.5 bg-gray-100/80 p-1 rounded-lg">
                        {['24 Hours', '3 Days', '1 Week', '30 Days', 'All Time'].map((filter) => (
                          <button
                            key={filter}
                            type="button"
                            onClick={() => handleTimeFilterChange(filter)}
                            aria-pressed={timeFilter === filter}
                            className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                              timeFilter === filter
                                ? 'bg-[#350003] text-white shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'
                            }`}
                          >
                            {filter === 'All Time' ? filter : `Last ${filter}`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="mb-4 text-xs text-gray-600">Requests submitted in the selected period, grouped by their current status.</p>
                    {reportLoading && <p role="status" className="text-sm text-gray-500">Loading request report…</p>}
                    {reportError && !reportLoading && (
                      <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                        {reportError}
                      </p>
                    )}

                    {/* Vertical Bar Chart Visualizer */}
                    <div aria-busy={reportLoading} className={`relative pt-4 pb-2 px-2 transition-opacity ${reportLoading ? 'opacity-60' : 'opacity-100'}`}>
                      {/* Grid Lines & Y-Axis Scale */}
                      <div className="relative h-48 w-full flex flex-col justify-between border-b border-gray-800">
                        {Array.from({ length: 6 }, (_, index) => requestChartMaximum - index * requestChartStep).map((val) => (
                          <div key={val} className="relative w-full flex items-center">
                            <span className="absolute -left-6 text-xs font-medium text-gray-600 w-4 text-right">
                              {val}
                            </span>
                            <div className="w-full border-b border-dashed border-gray-300" />
                          </div>
                        ))}

                        {/* Thicker Bars Container */}
                        <div className="absolute inset-0 pl-2 pr-2 flex items-end justify-around">
                          {requestReportData.map((bar, idx) => (
                            <div key={idx} className="flex flex-col items-center h-full justify-end flex-1 min-w-0 px-1">
                              <div
                                className="w-full max-w-16 bg-[#350003] rounded-t-2xl transition-all duration-300 hover:opacity-90"
                                title={`${bar.label}: ${bar.count}`}
                                style={{ height: `${(bar.count / requestChartMaximum) * 100}%` }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* X-Axis Labels */}
                      <div className="flex items-center justify-around pl-2 pr-2 mt-3 text-xs font-extrabold text-gray-900">
                        {requestReportData.map((bar, idx) => (
                          <span key={idx} title={`${bar.label}: ${bar.count}`} className="flex-1 min-w-0 text-center text-[11px] break-words px-1">
                            {bar.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Requestor's Report (Stacked Bar Chart) */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#d3d3d3] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-6">
                      <span className="text-[#350003]">
                        <IconListFilter />
                      </span>
                      <h2 className="text-base font-bold text-[#350003]">
                        Requestor&apos;s Report
                      </h2>
                    </div>

                    <p className="text-xs text-gray-600 mb-4">Top 3 by number of requests, excluding cancelled requests.</p>
                    {/* Stacked Bars List */}
                    <div className="flex flex-col gap-4 mb-6">
                      {requestorsData.length === 0 && <p className="text-sm text-gray-500">No requestors recorded.</p>}
                      {requestorsData.map((person) => {
                        const itemTotal = (person.items || []).reduce((sum, item) => sum + item.value, 0);
                        return (
                          <div key={person.id} className="flex items-center gap-3">
                            <span title={person.name} className="w-24 text-xs font-bold text-gray-900 text-left truncate">{person.name}</span>
                            <div role="img" aria-label={`${person.name}: ${person.total} requests`} title={`${person.name}: ${person.total} requests`} className="flex-1 h-3.5 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full flex" style={{ width: `${person.total / maxRequestorCount * 100}%` }}>
                                {(person.items || []).map((seg) => (
                                  <div key={seg.label} title={`${seg.label}: ${seg.value} requested`} className="h-full"
                                    style={{ width: `${itemTotal ? seg.value / itemTotal * 100 : 0}%`, backgroundColor: requestorColors[seg.label] }} />
                                ))}
                              </div>
                            </div>
                            <span className="text-xs font-bold text-gray-700 whitespace-nowrap">{person.total} requests</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Bottom Color Legend */}
                    <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] font-extrabold text-gray-800 border-t border-gray-100 pt-3">
                      {requestorLabels.map((label) => (
                        <div key={label} className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: requestorColors[label] }} />
                          <span>{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
