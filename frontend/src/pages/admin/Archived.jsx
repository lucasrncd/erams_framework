import React, { useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';

/* ── Inline SVG Icon ── */
function IconArchive() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" rx="1" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  );
}

export default function Archived() {
  const [activeSubTab, setActiveSubTab] = useState('resources');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample archived data matching Figma screens
  const [archivedResources] = useState([
    {
      id: 1,
      fullName: 'Luke Joseph Bolillan Renacido',
      email: 'lukejoseph.renacido@tup.edu.ph',
      employeeNo: 'TUPM-23-2213',
      purpose: 'Lecture / Class Discussion',
      section: 'TEST',
      subject: 'TEST',
      timeOfUse: 'April 22, 2026 3:57PM',
      room: 'TEST',
      expectedReturn: 'April 29, 2026 3:57PM',
      equipment: 'Extension Cord (x1)',
    },
  ]);

  return (
    <div className="flex min-h-screen bg-[#f8f9fa] font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 p-6 md:p-8 max-w-[1600px] mx-auto overflow-x-auto">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-[#350003]">
              <IconArchive />
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#350003] tracking-tight">
              Archive
            </h1>
          </div>

          {/* Search Box */}
          <div className="flex items-center w-full md:w-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, model, employee no"
              className="w-full md:w-80 px-4 py-2 bg-white border border-gray-300 rounded-l-lg text-xs md:text-sm focus:outline-none focus:border-[#550000]"
            />
            <button
              type="button"
              className="px-5 py-2 bg-[#550000] text-white text-xs md:text-sm font-bold rounded-r-lg hover:bg-[#350003] transition-colors"
            >
              Search
            </button>
          </div>
        </div>

        {/* Sub-tabs: Resources vs Equipment */}
        <div className="flex items-center gap-2 border-b border-gray-200 mb-4">
          <button
            type="button"
            onClick={() => setActiveSubTab('resources')}
            className={`flex items-center gap-2 px-5 py-2 text-xs md:text-sm font-bold rounded-t-lg transition-colors ${
              activeSubTab === 'resources'
                ? 'bg-[#550000] text-white'
                : 'text-gray-700 hover:text-gray-900 bg-gray-100'
            }`}
          >
            <span>Resources</span>
            <span className="w-4 h-4 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center font-black">
              8
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('equipment')}
            className={`flex items-center gap-2 px-5 py-2 text-xs md:text-sm font-bold rounded-t-lg transition-colors ${
              activeSubTab === 'equipment'
                ? 'bg-[#550000] text-white'
                : 'text-gray-700 hover:text-gray-900 bg-gray-100'
            }`}
          >
            <span>Equipment</span>
            <span className="w-4 h-4 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center font-black">
              9
            </span>
          </button>
        </div>

        {/* Archived Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-left text-xs font-medium border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-[#550000] text-white font-bold uppercase tracking-wider text-[11px]">
                <th className="p-3">FULL NAME</th>
                <th className="p-3">EMAIL</th>
                <th className="p-3">EMPLOYEE NO.</th>
                <th className="p-3">PURPOSE</th>
                <th className="p-3">SECTION</th>
                <th className="p-3">SUBJECT</th>
                <th className="p-3">TIME OF USE</th>
                <th className="p-3">ROOM</th>
                <th className="p-3">EXPECTED RETURN</th>
                <th className="p-3">EQUIPMENT (NAME & QTY)</th>
                <th className="p-3 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {archivedResources.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 font-bold text-gray-900">{row.fullName}</td>
                  <td className="p-3 text-gray-600">{row.email}</td>
                  <td className="p-3 font-mono text-gray-700">{row.employeeNo}</td>
                  <td className="p-3 text-gray-700">{row.purpose}</td>
                  <td className="p-3 text-gray-700">{row.section}</td>
                  <td className="p-3 text-gray-700">{row.subject}</td>
                  <td className="p-3 text-gray-600">{row.timeOfUse}</td>
                  <td className="p-3 text-gray-700">{row.room}</td>
                  <td className="p-3 text-gray-600">{row.expectedReturn}</td>
                  <td className="p-3 font-semibold text-gray-800">{row.equipment}</td>
                  <td className="p-3 text-center whitespace-nowrap">
                    <button
                      type="button"
                      className="px-4 py-1.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-md text-[11px] transition-colors"
                    >
                      Restore
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}