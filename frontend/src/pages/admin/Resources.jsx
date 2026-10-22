import React, { useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';

/* ── Inline SVG Icons ── */
function IconBook() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function IconChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function Resources() {
  const [activeTab, setActiveTab] = useState('All Request');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample data matching Figma design
  const [resourceRequests, setResourceRequests] = useState([
    {
      id: 1,
      fullName: 'Luke Joseph Bolillan Renacido',
      email: 'lukejoseph.renacido@tup.edu.ph',
      idNo: 'TUPM-23-2213',
      purpose: 'Lecture / Class Discussion',
      address: 'Blk. 1, Malungay...',
      section: 'TEST',
      startOfUse: 'April 22, 2026 3:57PM',
      endOfUse: 'April 29, 2026 3:57PM',
      item: 'Autonomous Edge...',
      progress: 'Pending',
    },
  ]);

  const tabs = [
    { label: 'All Request', count: null },
    { label: 'Pending', count: 3 },
    { label: 'Ready-To-Claim', count: 4 },
    { label: 'Borrowed', count: 2 },
    { label: 'Returned', count: 1 },
    { label: 'Cancelled', count: 4 },
  ];

  const handleStatusChange = (id, newStatus) => {
    setResourceRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, progress: newStatus } : req))
    );
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9fa] font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 p-6 md:p-8 max-w-[1600px] mx-auto overflow-x-auto">
        {/* Header Bar: Title + Search */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-[#350003]">
              <IconBook />
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#350003] tracking-tight">
              Resources
            </h1>
          </div>

          {/* Search Box */}
          <div className="flex items-center w-full md:w-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, employee no"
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

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-gray-200 mb-4 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveTab(tab.label)}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm font-bold rounded-t-lg transition-colors whitespace-nowrap ${
                activeTab === tab.label
                  ? 'bg-[#550000] text-white'
                  : 'text-gray-700 hover:text-gray-900 bg-gray-100'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className="w-4 h-4 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center font-black">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-left text-xs font-medium border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-[#550000] text-white font-bold uppercase tracking-wider text-[11px]">
                <th className="p-3">FULL NAME</th>
                <th className="p-3">EMAIL</th>
                <th className="p-3">ID No.</th>
                <th className="p-3">PURPOSE</th>
                <th className="p-3">ADDRESS</th>
                <th className="p-3">SECTION</th>
                <th className="p-3">START OF USE</th>
                <th className="p-3">END OF USE</th>
                <th className="p-3">ITEM</th>
                <th className="p-3">PROGRESS</th>
                <th className="p-3 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {resourceRequests.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 font-bold text-gray-900">{row.fullName}</td>
                  <td className="p-3 text-gray-600">{row.email}</td>
                  <td className="p-3 font-mono text-gray-700">{row.idNo}</td>
                  <td className="p-3 text-gray-700">{row.purpose}</td>
                  <td className="p-3 text-gray-600 truncate max-w-[120px]">{row.address}</td>
                  <td className="p-3 text-gray-700">{row.section}</td>
                  <td className="p-3 text-gray-600">{row.startOfUse}</td>
                  <td className="p-3 text-gray-600">{row.endOfUse}</td>
                  <td className="p-3 font-semibold text-gray-800">{row.item}</td>
                  <td className="p-3">
                    <div className="relative inline-block">
                      <select
                        value={row.progress}
                        onChange={(e) => handleStatusChange(row.id, e.target.value)}
                        className="appearance-none bg-amber-100 text-amber-800 font-bold px-3 py-1 pr-6 rounded-full text-[11px] cursor-pointer border border-amber-300 focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Ready-To-Claim">Ready-To-Claim</option>
                        <option value="Borrowed">Borrowed</option>
                        <option value="Returned">Returned</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-amber-800">
                        <IconChevronDown />
                      </span>
                    </div>
                  </td>
                  <td className="p-3 text-center space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-md text-[11px] transition-colors"
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      className="px-3 py-1 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-md text-[11px] transition-colors"
                    >
                      Archive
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