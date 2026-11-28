import RequestDate from '../../components/admin/RequestDate';
import RequestTableViewport from '../../components/admin/RequestTableViewport';
import { notifyError, notifySuccess } from '../../services/adminNotifications';
import { useEffect, useMemo, useRef, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import CancellationReasonModal from '../../components/admin/CancellationReasonModal';
import ReturnConfirmationModal from '../../components/admin/ReturnConfirmationModal';
import {
  archiveAdminRequest,
  fetchAdminRequestCounts,
  fetchAdminRequests,
  updateAdminRequestProgress,
} from '../../services/api';
import { allowedRequestStatuses } from '../../services/requestStatus';

/* ── Inline SVG Icons ── */
function IconEquipment() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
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

export default function Equipments() {
  const [activeTab, setActiveTab] = useState('All Request');
  const [searchQuery, setSearchQuery] = useState('');

  const [equipmentRequests, setEquipmentRequests] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(equipmentRequests.length / itemsPerPage) || 1;
  const paginatedRequests = useMemo(() => {
    const page = Math.min(Math.max(currentPage, 1), totalPages);
    const start = (page - 1) * itemsPerPage;
    return equipmentRequests.slice(start, start + itemsPerPage);
  }, [equipmentRequests, currentPage, totalPages]);
  const [counts, setCounts] = useState({});
  const loadSequence = useRef(0);
  const [pendingStatus, setPendingStatus] = useState({});
  const [saving, setSaving] = useState(false);
  const [cancellationRequest, setCancellationRequest] = useState(null);
  const [returnConfirmationRequest, setReturnConfirmationRequest] = useState(null);

  const tabs = ['All Request', 'Pending', 'Ready-To-Claim', 'Borrowed', 'Returned', 'Cancelled']
    .map((label) => ({ label, count: label === 'All Request' ? null : counts[label] || 0 }));

  const loadRequests = async () => {
    const sequence = ++loadSequence.current;
    try {
      const [requestsResponse, countsResponse] = await Promise.all([
        fetchAdminRequests('equipment', { status: activeTab, search: searchQuery }),
        fetchAdminRequestCounts('equipment'),
      ]);
      if (sequence !== loadSequence.current) return;
      setEquipmentRequests(requestsResponse.data.data || []);
      setCounts(countsResponse.data.data || {});
      setCurrentPage(1);
    } catch (error) {
      if (sequence === loadSequence.current) notifyError(error.message);
    }
  };

  // The loader owns the request lifecycle for the selected tab/search state.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { loadRequests(); }, [activeTab, searchQuery]);

  const clearPendingStatus = (id) => {
    setPendingStatus((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const closeCancellation = () => {
    clearPendingStatus(cancellationRequest.id);
    setCancellationRequest(null);
  };

  const closeReturnConfirmation = () => {
    clearPendingStatus(returnConfirmationRequest.id);
    setReturnConfirmationRequest(null);
  };

  const saveProgress = async (row, progress, remarks = '', returnConfirmed = false) => {
    setSaving(true);
    try {
      await updateAdminRequestProgress(row.id, progress, remarks, row.progress, returnConfirmed);
      setEquipmentRequests((current) => current.map((item) => item.id === row.id
        ? { ...item, progress, cancelReason: remarks } : item));
      clearPendingStatus(row.id);
      notifySuccess('Request status updated successfully.');
      await loadRequests();
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (row) => {
    const newStatus = pendingStatus[row.id] ?? row.progress;
    if (saving || newStatus === row.progress) return;
    if (newStatus === 'Cancelled') {
      setCancellationRequest(row);
      return;
    }
    if (newStatus === 'Returned') {
      setReturnConfirmationRequest(row);
      return;
    }
    try {
      await saveProgress(row, newStatus);
    } catch (error) {
      clearPendingStatus(row.id);
      notifyError(error.message);
    }
  };

  const handleArchive = async (id) => {
    if (saving) return;
    setSaving(true);
    try {
      await archiveAdminRequest(id);
      notifySuccess('Request archived successfully.');
      await loadRequests();
    } catch (error) {
      notifyError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9fa] font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-6 md:p-8 max-w-[1600px] mx-auto">
        {/* Header Bar: Title + Search */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-[#350003]">
              <IconEquipment />
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#350003] tracking-tight">
              Equipment
            </h1>
          </div>

          {/* Search Box */}
          <div className="flex items-center w-full md:w-auto">
            <input
              type="text"
              disabled={saving}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, employee no, or equipment"
              className="w-full md:w-80 px-4 py-2 bg-white border border-gray-300 rounded-l-lg text-xs md:text-sm focus:outline-none focus:border-[#550000]"
            />
            <button
              type="button"
              onClick={loadRequests}
              disabled={saving}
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
              disabled={saving}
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
        <RequestTableViewport>
          <table className="w-full text-left text-xs font-medium border-collapse min-w-[1100px]">
            <thead>
              <tr className="bg-[#550000] text-white font-bold uppercase tracking-wider text-[11px]">
                <th className="sticky left-0 z-10 min-w-[140px] bg-[#550000] p-3 shadow-[1px_0_0_#e5e7eb]">FULL NAME</th>
                <th className="p-3">EMAIL</th>
                <th className="p-3">ID No.</th>
                <th className="p-3">PURPOSE</th>
                <th className="p-3">SUBJECT</th>
                <th className="p-3">LOCATION</th>
                <th className="p-3">SECTION</th>
                <th className="p-3">TIME OF USE</th>
                <th className="p-3">END OF USE</th>
                <th className="p-3">EQUIPMENT (NAME & QTY)</th>
                <th className="p-3">PROGRESS</th>
                <th className="p-3">REASON</th>
                <th className="p-3 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedRequests.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                  <td className="sticky left-0 z-10 min-w-[140px] bg-white p-3 font-bold text-gray-900 shadow-[1px_0_0_#e5e7eb]">{row.fullName}</td>
                  <td className="p-3 text-gray-600">{row.email}</td>
                  <td className="p-3 font-mono text-gray-700">{row.idNo}</td>
                  <td className="p-3 text-gray-700">{row.purpose}</td>
                  <td className="p-3 text-gray-700">{row.subject}</td>
                  <td className="p-3 text-gray-700">{row.location}</td>
                  <td className="p-3 text-gray-700">{row.section}</td>
                  <td className="p-3 text-gray-600"><RequestDate value={row.timeOfUse} /></td>
                  <td className="p-3 text-gray-600"><RequestDate value={row.endOfUse} /></td>
                  <td className="p-3 font-semibold text-gray-800">{row.equipment}</td>
                  <td className="p-3">
                    <div className="relative inline-block">
                      <select
                        value={pendingStatus[row.id] ?? row.progress}
                        disabled={saving}
                        aria-label={`Status for request ${row.id}`}
                        onChange={(e) => setPendingStatus((current) => ({ ...current, [row.id]: e.target.value }))}
                        className="appearance-none bg-amber-100 text-amber-800 font-bold px-3 py-1 pr-6 rounded-full text-[11px] cursor-pointer disabled:opacity-50 border border-amber-300 focus:outline-none"
                      >
                        <option value={row.progress}>{row.progress}</option>
                        {allowedRequestStatuses(row.progress).map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                      {saving && pendingStatus[row.id] && <span role="status" className="ml-2 text-xs">Saving...</span>}
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-amber-800">
                        <IconChevronDown />
                      </span>
                    </div>
                    {!saving && pendingStatus[row.id] && pendingStatus[row.id] !== row.progress && <p className="mt-1 text-xs font-semibold text-amber-800">Not saved</p>}
                  </td>
                  <td className="p-3 text-gray-700 max-w-[240px] break-words">
                    {row.progress === 'Cancelled' ? row.cancelReason : row.progress === 'Rejected' ? row.rejectionReason : ''}
                  </td>
                  <td className="p-3 text-center space-x-1.5 whitespace-nowrap">
                    <button type="button" onClick={() => handleUpdate(row)}
                      disabled={saving || !pendingStatus[row.id] || pendingStatus[row.id] === row.progress}
                      className="px-3 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold rounded-md text-xs cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2">
                      Update
                    </button>
                    <button
                      type="button"
                      disabled={saving || !['Returned', 'Cancelled'].includes(row.progress)}
                      onClick={() => handleArchive(row.id)}
                      className="px-3 py-1 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-md text-[11px] transition-colors"
                    >
                      Archive
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {equipmentRequests.length > itemsPerPage && (
            <div className="border-t border-[#f0f0f0] bg-white px-4 py-3 flex items-center justify-center gap-3 text-xs select-none">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                disabled={currentPage <= 1}
                aria-label="Previous equipment requests page"
                className="rounded-full border border-[#550000] px-3 py-1.5 font-semibold text-[#550000] hover:bg-[#550000]/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ←
              </button>
              <span className="font-semibold text-gray-600">Page {currentPage} of {totalPages}</span>
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
                disabled={currentPage >= totalPages}
                aria-label="Next equipment requests page"
                className="rounded-full bg-[#550000] px-3 py-1.5 font-semibold text-white hover:bg-[#350003] disabled:cursor-not-allowed disabled:opacity-40"
              >
                →
              </button>
            </div>
          )}
        </RequestTableViewport>
      </main>
      {cancellationRequest && (
        <CancellationReasonModal
          onClose={closeCancellation}
          onConfirm={async (reason) => {
            await saveProgress(cancellationRequest, 'Cancelled', reason);
            setCancellationRequest(null);
          }} />
      )}
      {returnConfirmationRequest && (
        <ReturnConfirmationModal
          onClose={closeReturnConfirmation}
          onConfirm={async () => {
            await saveProgress(returnConfirmationRequest, 'Returned', '', true);
            setReturnConfirmationRequest(null);
          }} />
      )}
    </div>
  );
}
