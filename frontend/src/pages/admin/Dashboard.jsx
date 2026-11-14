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
  const [activeToggle, setActiveToggle] = useState('equipment');
  const [timeFilter, setTimeFilter] = useState('24 Hours');

  // KPI Data matching 2x3 grid
  const kpiData = [
    { label: 'TOTAL REQUEST', value: '3' },
    { label: 'PENDING', value: '10' },
    { label: 'READY-TO-CLAIM', value: '4' },
    { label: 'BORROWED', value: '9' },
    { label: 'RETURNED', value: '6' },
    { label: 'CANCELLED', value: '3' },
  ];

  // Vertical Bar Chart Data (Thicker Bars)
  const requestReportData = [
    { label: 'Pending', heightPct: 92 },
    { label: 'Ready-to-Claim', heightPct: 42 },
    { label: 'Borrowed', heightPct: 88 },
    { label: 'Returned', heightPct: 62 },
    { label: 'Cancelled', heightPct: 32 },
  ];

  // Equipments Pie Chart Data
  const equipmentPieData = [
    { label: 'INTERACTIVE BOARD', value: 12, color: '#14b8a6' },
    { label: 'PROJECTOR', value: 22, color: '#3b82f6' },
    { label: 'SMART TV', value: 12, color: '#6366f1' },
    { label: 'HDMI CABLES', value: 12, color: '#ec4899' },
    { label: 'EXTENSION CORD', value: 15, color: '#f59e0b' },
  ];

  // Requestor's Report Stacked Bars Data
  const requestorsData = [
    {
      name: 'E. Dela Cruz',
      segments: [
        { widthPct: 25, color: '#14b8a6' },
        { widthPct: 45, color: '#f59e0b' },
        { widthPct: 28, color: '#3b82f6' },
        { widthPct: 2, color: '#e2e8f0' },
      ],
    },
    {
      name: 'A. Tomagan',
      segments: [
        { widthPct: 22, color: '#14b8a6' },
        { widthPct: 28, color: '#f59e0b' },
        { widthPct: 28, color: '#ec4899' },
        { widthPct: 22, color: '#3b82f6' },
      ],
    },
    {
      name: 'P. Bator',
      segments: [
        { widthPct: 28, color: '#14b8a6' },
        { widthPct: 18, color: '#f59e0b' },
        { widthPct: 20, color: '#ec4899' },
        { widthPct: 22, color: '#6366f1' },
        { widthPct: 12, color: '#3b82f6' },
      ],
    },
    {
      name: 'M. Garcia',
      segments: [
        { widthPct: 28, color: '#14b8a6' },
        { widthPct: 18, color: '#f59e0b' },
        { widthPct: 20, color: '#ec4899' },
        { widthPct: 22, color: '#3b82f6' },
        { widthPct: 12, color: '#cbd5e1' },
      ],
    },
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
            <p className="text-xs text-gray-500 font-medium mt-1">
              Equipment Management & Request System
            </p>
          </div>

          {/* Toggle Pills: Resources vs Equipments */}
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
              <span>Equipments</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                activeToggle === 'equipment' ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
              }`}>
                9
              </span>
            </button>
          </div>
        </div>

        {/* ── 2. Grid Dashboard Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN (5 cols): 2x3 KPI Grid + Equipments Pie Chart */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* 2x3 KPI Grid with Bigger Numbers */}
            <div className="grid grid-cols-3 gap-4">
              {kpiData.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 border-l-4 border-l-[#550000] flex flex-col justify-between min-h-[115px]"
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

            {/* Equipments Pie Chart Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex-1 flex flex-col justify-between min-h-[360px]">
              <div className="flex items-center gap-2.5 mb-6">
                <span className="text-[#350003]">
                  <IconPieChart />
                </span>
                <h2 className="text-base font-bold text-[#350003]">
                  Equipments Pie Chart
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                {/* Donut Graphic */}
                <div className="relative w-44 h-44 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4" />
                    {/* Segment 1: Interactive Board */}
                    <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#14b8a6" strokeWidth="4" strokeDasharray="28.6 71.4" strokeDashoffset="0" />
                    {/* Segment 2: Projector */}
                    <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#3b82f6" strokeWidth="4" strokeDasharray="42.9 57.1" strokeDashoffset="-28.6" />
                    {/* Segment 3: Smart TV */}
                    <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#6366f1" strokeWidth="4" strokeDasharray="28.6 71.4" strokeDashoffset="-71.5" />
                    {/* Segment 4: HDMI Cables */}
                    <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#ec4899" strokeWidth="4" strokeDasharray="40.6 59.4" strokeDashoffset="-100.1" />
                    {/* Segment 5: Extension Cord */}
                    <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f59e0b" strokeWidth="4" strokeDasharray="14.3 85.7" strokeDashoffset="-140.7" />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Total Value</span>
                    <span className="text-2xl font-black text-[#350003] leading-none">72</span>
                  </div>
                </div>

                {/* Table Breakdown */}
                <div className="w-full flex-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-gray-900 border-b border-gray-100 pb-2 mb-3">
                    <span>Equipments</span>
                    <span>Value</span>
                  </div>
                  <div className="flex flex-col gap-3">
                    {equipmentPieData.map((row, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: row.color }} />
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
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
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
                    {['24 Hours', '3 Days', '1 Week', '1 Month'].map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setTimeFilter(filter)}
                        className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                          timeFilter === filter
                            ? 'bg-[#350003] text-white shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Vertical Bar Chart Visualizer */}
                <div className="relative pt-4 pb-2 px-2">
                  {/* Grid Lines & Y-Axis Scale */}
                  <div className="relative h-48 w-full flex flex-col justify-between border-b border-gray-800">
                    {[10, 8, 6, 4, 2, 0].map((val) => (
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
                        <div key={idx} className="flex flex-col items-center h-full justify-end w-16">
                          <div
                            className="w-12 sm:w-16 bg-[#350003] rounded-t-2xl transition-all duration-300 hover:opacity-90"
                            style={{ height: `${bar.heightPct}%` }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* X-Axis Labels */}
                  <div className="flex items-center justify-around pl-2 pr-2 mt-3 text-xs font-extrabold text-gray-900">
                    {requestReportData.map((bar, idx) => (
                      <span key={idx} className="w-16 text-center text-[11px] truncate">
                        {bar.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Requestor's Report (Stacked Bar Chart) */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <span className="text-[#350003]">
                    <IconListFilter />
                  </span>
                  <h2 className="text-base font-bold text-[#350003]">
                    Requestor's Report
                  </h2>
                </div>

                {/* Stacked Bars List */}
                <div className="flex flex-col gap-4 mb-6">
                  {requestorsData.map((person, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <span className="w-24 text-xs font-bold text-gray-900 text-left truncate">
                        {person.name}
                      </span>
                      <div className="flex-1 h-3.5 bg-gray-100 rounded-full overflow-hidden flex items-center gap-0.5">
                        {person.segments.map((seg, sIdx) => (
                          <div
                            key={sIdx}
                            className="h-full rounded-sm"
                            style={{ width: `${seg.widthPct}%`, backgroundColor: seg.color }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Color Legend */}
                <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] font-extrabold text-gray-800 border-t border-gray-100 pt-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#14b8a6]" />
                    <span>INTERACTIVE BOARD</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                    <span>EXTENSION CORD</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
                    <span>PROJECTOR</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]" />
                    <span>SMART TV</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ec4899]" />
                    <span>HDMI CABLES</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}