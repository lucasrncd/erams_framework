import React, { useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';

/* ── Inline SVG Icons ── */
function IconBook() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function IconEquipment() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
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

export default function Dashboard() {
  const [activeToggle, setActiveToggle] = useState('resources');
  const [timeFilter, setTimeFilter] = useState('1 DAY');

  // KPI Card Data matching Figma design
  const kpiData = [
    { label: 'TOTAL REQUEST', value: '3', trend: '↗12%', isUp: true },
    { label: 'PENDING', value: '10', trend: '↘6%', isUp: false },
    { label: 'READY-TO-CLAIM', value: '4', trend: '↘6%', isUp: false },
    { label: 'BORROWED', value: '9', trend: '↗11%', isUp: true },
    { label: 'RETURNED', value: '6', trend: '↗8%', isUp: true },
    { label: 'CANCELLED', value: '3', trend: '↗5%', isUp: true },
  ];

  // Pie chart breakdown items matching Figma design
  const pieBreakdown = [
    { label: 'Pending', count: 12, percentage: '28.6%', color: '#10b981' },
    { label: 'Ready-To-Claim', count: 22, percentage: '42.9%', color: '#3b82f6' },
    { label: 'Borrowed', count: 12, percentage: '28.6%', color: '#6366f1' },
    { label: 'Returned', count: 12, percentage: '40.6%', color: '#ec4899' },
    { label: 'Cancelled', count: 15, percentage: '14.3%', color: '#f59e0b' },
  ];

  const statusLegend = [
    { label: 'Not Processed', color: '#cbd5e1', border: '#94a3b8' },
    { label: 'Pending', color: '#fef3c7', border: '#f59e0b' },
    { label: 'Ready to Claim', color: '#e0f2fe', border: '#38bdf8' },
    { label: 'Borrowed', color: '#dbeafe', border: '#60a5fa' },
    { label: 'Returned', color: '#dcfce7', border: '#4ade80' },
    { label: 'Cancelled', color: '#fee2e2', border: '#f87171' },
  ];

  return (
    <div className="flex min-h-screen bg-[#f8f9fa] font-sans antialiased text-[#222222]">
      {/* Sidebar Navigation */}
      <AdminSidebar />

      {/* Main Content Viewport */}
      <main className="flex-1 p-6 md:p-8 max-w-[1600px] mx-auto overflow-y-auto">
        {/* ── 1. Top Header Box ── */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#350003] tracking-tight">
              Admin Dash Board
            </h1>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Equipment Management & Request System
            </p>
          </div>

          {/* Toggle Pills: Resources vs Equipment */}
          <div className="bg-gray-100/80 p-1.5 rounded-full flex items-center gap-1 border border-gray-200">
            <button
              type="button"
              onClick={() => setActiveToggle('resources')}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs md:text-sm font-bold transition-all duration-150 ${
                activeToggle === 'resources'
                  ? 'bg-[#550000] text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <IconBook />
              <span>Resources</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                activeToggle === 'resources' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
              }`}>
                9
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveToggle('equipment')}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs md:text-sm font-bold transition-all duration-150 ${
                activeToggle === 'equipment'
                  ? 'bg-[#550000] text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <IconEquipment />
              <span>Equipment</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                activeToggle === 'equipment' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
              }`}>
                9
              </span>
            </button>
          </div>
        </div>

        {/* ── 2. KPI Cards Grid (6 Cards) ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
          {kpiData.map((card, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 border-l-4 border-l-[#550000] flex flex-col justify-between min-h-[105px] transition-transform hover:-translate-y-0.5"
            >
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                {card.label}
              </span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-2xl font-black text-[#350003] leading-none">
                  {card.value}
                </span>
                <span className={`text-xs font-bold ${card.isUp ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {card.trend}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ── 3. Charts Container (Report & Pie Chart) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Request Report Chart (2/3 width) */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              {/* Header & Filter Buttons */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-[#550000]">
                    <IconBarChart />
                  </span>
                  <h2 className="text-base font-bold text-[#350003]">
                    Request Report
                  </h2>
                </div>

                <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-lg">
                  {['1 DAY', '3 Days', '1 Week', '1 Month'].map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setTimeFilter(filter)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                        timeFilter === filter
                          ? 'bg-[#550000] text-white shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart Legend */}
              <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
                {statusLegend.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span
                      className="w-3.5 h-3.5 rounded-sm border"
                      style={{ backgroundColor: item.color, borderColor: item.border }}
                    />
                    <span className="text-[11px] font-medium text-gray-600">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bar Canvas Graphic */}
              <div className="relative h-48 w-full border-b border-gray-200 flex items-end justify-center px-4 pb-2">
                {/* Visual Bar Indicator */}
                <div className="w-full max-w-xl h-4 bg-[#fef3c7] border border-[#f59e0b] rounded-full shadow-inner" />
              </div>
            </div>

            <div className="text-center mt-3">
              <span className="text-[11px] text-gray-400 font-mono">
                2026-04-22
              </span>
            </div>
          </div>

          {/* Request Pie Chart (1/3 width) */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-[#550000]">
                  <IconBarChart />
                </span>
                <h2 className="text-base font-bold text-[#350003]">
                  Request Pie Chart
                </h2>
              </div>

              {/* Donut Graphic */}
              <div className="relative w-44 h-44 mx-auto mb-6 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  {/* Background Track */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#f1f5f9"
                    strokeWidth="3.8"
                  />
                  {/* Segment 1: Pending */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="3.8"
                    strokeDasharray="28.6 71.4"
                    strokeDashoffset="0"
                  />
                  {/* Segment 2: Ready-To-Claim */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#3b82f6"
                    strokeWidth="3.8"
                    strokeDasharray="42.9 57.1"
                    strokeDashoffset="-28.6"
                  />
                  {/* Segment 3: Borrowed */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#6366f1"
                    strokeWidth="3.8"
                    strokeDasharray="28.6 71.4"
                    strokeDashoffset="-71.5"
                  />
                  {/* Segment 4: Returned */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#ec4899"
                    strokeWidth="3.8"
                    strokeDasharray="40.6 59.4"
                    strokeDashoffset="-100.1"
                  />
                  {/* Segment 5: Cancelled */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="3.8"
                    strokeDasharray="14.3 85.7"
                    strokeDashoffset="-140.7"
                  />
                </svg>

                {/* Donut Center Label */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                    Total Value
                  </span>
                  <span className="text-2xl font-black text-[#350003] leading-none">
                    72
                  </span>
                </div>
              </div>

              {/* Table Breakdown Header */}
              <div className="grid grid-cols-12 text-[11px] font-bold text-gray-400 border-b border-gray-100 pb-2 mb-2 px-1">
                <span className="col-span-6">Progress</span>
                <span className="col-span-3 text-right">Value</span>
                <span className="col-span-3 text-right">%</span>
              </div>

              {/* Breakdown List */}
              <div className="flex flex-col gap-2.5 px-1">
                {pieBreakdown.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center text-xs">
                    <div className="col-span-6 flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: row.color }}
                      />
                      <span className="font-semibold text-gray-700 truncate">
                        {row.label}
                      </span>
                    </div>
                    <span className="col-span-3 text-right font-bold text-gray-800">
                      {row.count}
                    </span>
                    <span className="col-span-3 text-right font-extrabold text-gray-900">
                      {row.percentage}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}