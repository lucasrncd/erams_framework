import { notifyError, notifySuccess } from '../../services/adminNotifications';
import { useEffect, useMemo, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { approveWaitlist, fetchWaitlist, rejectWaitlist } from '../../services/api';

/* ── Inline SVG Icons ── */
function IconWaitlist() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function Waitlist() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserForReject, setSelectedUserForReject] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  const [waitlistUsers, setWaitlistUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(waitlistUsers.length / itemsPerPage) || 1;
  const paginatedUsers = useMemo(() => {
    const page = Math.min(Math.max(currentPage, 1), totalPages);
    const start = (page - 1) * itemsPerPage;
    return waitlistUsers.slice(start, start + itemsPerPage);
  }, [waitlistUsers, currentPage, totalPages]);

  const loadWaitlist = async () => {
    try {
      const response = await fetchWaitlist(searchQuery);
      setWaitlistUsers(response.data.data || []);
      setCurrentPage(1);

    } catch (error) {
      notifyError(error.message);
    }
  };

  // The loader owns the request lifecycle for the current search.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { loadWaitlist(); }, [searchQuery]);

  const handleOpenRejectModal = (user) => {

    setSelectedUserForReject(user);
    setRejectReason('');
  };

  const handleCloseRejectModal = () => {
    setSelectedUserForReject(null);
    setRejectReason('');

  };

  const handleApprove = async (id) => {

    try {
      await approveWaitlist(id);
      notifySuccess('Account approved successfully.');
      await loadWaitlist();
    } catch (error) {
      notifyError(error.message);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim() || rejecting) return;

    setRejecting(true);
    try {
      await rejectWaitlist(selectedUserForReject.id, rejectReason.trim());
      handleCloseRejectModal();
      notifySuccess('Account rejected successfully.');
      await loadWaitlist();
    } catch (error) {
      notifyError(error.message);
    } finally {
      setRejecting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9fa] font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 p-6 md:p-8 max-w-[1600px] mx-auto overflow-x-auto">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-[#350003]">
              <IconWaitlist />
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#350003] tracking-tight">
              Waitlist User
            </h1>
          </div>

          {/* Search Box */}
          <div className="flex items-center w-full md:w-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, model"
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

        {/* Waitlist Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-left text-xs font-medium border-collapse min-w-[1100px]">
            <thead>
              <tr className="bg-[#550000] text-white font-bold uppercase tracking-wider text-[11px]">
                <th className="p-3">FULL NAME</th>
                <th className="p-3">EMAIL</th>
                <th className="p-3">EMPLOYEE NO.</th>
                <th className="p-3">ADDRESS</th>
                <th className="p-3">DEPARTMENT</th>
                <th className="p-3 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-3 font-bold text-gray-900">{user.fullName}</td>
                  <td className="p-3 text-gray-600">{user.email}</td>
                  <td className="p-3 font-mono text-gray-700">{user.employeeNo}</td>
                  <td className="p-3 text-gray-700">{user.address}</td>
                  <td className="p-3 text-gray-700">{user.department}</td>
                  <td className="p-3 text-center space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleOpenRejectModal(user)}
                      className="px-3 py-1 bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 font-bold rounded-md text-[11px] transition-colors"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApprove(user.id)}
                      className="px-3 py-1 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-md text-[11px] transition-colors"
                    >
                      Approve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {waitlistUsers.length > itemsPerPage && (
          <div className="mt-3 flex items-center justify-center gap-3 text-xs select-none">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
              disabled={currentPage <= 1}
              aria-label="Previous waitlist page"
              className="rounded-full border border-[#550000] px-3 py-1.5 font-semibold text-[#550000] hover:bg-[#550000]/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ←
            </button>
            <span className="font-semibold text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
              disabled={currentPage >= totalPages}
              aria-label="Next waitlist page"
              className="rounded-full bg-[#550000] px-3 py-1.5 font-semibold text-white hover:bg-[#350003] disabled:cursor-not-allowed disabled:opacity-40"
            >
              →
            </button>
          </div>
        )}

        {/* ── Reject User Modal Overlay ── */}
        {selectedUserForReject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
              {/* Close Icon */}
              <button
                type="button"
                onClick={handleCloseRejectModal}
                disabled={rejecting}
                aria-label="Close rejection dialog"
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <IconClose />
              </button>

              {/* Modal Title */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-[#550000] text-white flex items-center justify-center text-xs font-bold">
                  ✕
                </div>
                <h2 className="text-xl font-bold text-[#350003]">
                  Reject User
                </h2>
              </div>

              {/* User Summary Pill Box */}
              <div className="bg-gray-100 rounded-xl p-4 flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#550000] text-white font-bold flex items-center justify-center text-sm">
                  {selectedUserForReject.initials}
                </div>
                <div className="flex flex-col text-xs">
                  <span className="text-gray-500 font-semibold">User Name:</span>
                  <span className="font-bold text-[#350003] text-sm">
                    {selectedUserForReject.fullName}
                  </span>
                  <span className="text-gray-500 font-semibold mt-1">User Email:</span>
                  <span className="font-medium text-gray-700">
                    {selectedUserForReject.email}
                  </span>
                </div>
              </div>

              {/* Reason Input */}
              <div className="mb-6">
                <label htmlFor="waitlist-rejection-reason" className="block text-xs font-bold text-[#350003] mb-1.5">
                  Reason (required):
                </label>
                <textarea
                  id="waitlist-rejection-reason"
                  rows={4}
                  disabled={rejecting}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Put the reason why he/she reject for sign up user..."
                  className="w-full p-3 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-[#550000]"
                />
              </div>


              {/* Actions */}
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseRejectModal}
                  disabled={rejecting}
                  className="px-5 py-2 rounded-full border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={rejecting || !rejectReason.trim()}
                  className="px-6 py-2 rounded-full bg-[#550000] hover:bg-[#350003] disabled:opacity-50 text-white text-xs font-bold transition-colors"
                >
                  {rejecting ? 'Rejecting…' : 'Reject'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
