import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminOfflineIndicator from '../../components/admin/AdminOfflineIndicator';
import AdminTableSkeleton from '../../components/admin/AdminTableSkeleton';
import AdminPaginationFooter from '../../components/admin/AdminPaginationFooter';
import { isBackendConnectionError } from '../../components/admin/adminRequestHelpers';
import { notifyError, notifySuccess } from '../../services/adminNotifications';
import { approveWaitlist, fetchWaitlist, rejectWaitlist } from '../../services/api';

const WAITLIST_SKELETON_COLUMNS = [
  { key: 'fullName', headerWidth: 'w-24', thClass: 'min-w-[180px]', variant: 'text' },
  { key: 'email', headerWidth: 'w-16', thClass: 'min-w-[200px]', variant: 'text' },
  { key: 'employeeNo', headerWidth: 'w-24', thClass: 'w-36', variant: 'code' },
  { key: 'address', headerWidth: 'w-20', thClass: 'min-w-[180px]', variant: 'text' },
  { key: 'department', headerWidth: 'w-24', thClass: 'w-40', variant: 'text' },
  { key: 'action', headerWidth: 'w-16', align: 'center', thClass: 'w-44', variant: 'actions' },
];

function IconSearch() {
  return (
    <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconClose({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconEmpty() {
  return (
    <svg className="w-11 h-11 text-gray-400" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

export default function Waitlist() {
  const [searchInput, setSearchInput] = useState('');
  const [committedSearch, setCommittedSearch] = useState('');
  const [selectedUserForReject, setSelectedUserForReject] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [approvingId, setApprovingId] = useState(null);

  const [waitlistUsers, setWaitlistUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [isBackendOff, setIsBackendOff] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadSequence = useRef(0);

  // Debounce live search typing smoothly without flickering on every keystroke
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === committedSearch) return undefined;
    const timer = setTimeout(() => {
      setCommittedSearch(trimmed);
      setCurrentPage(1);
      setLoading(true);
      setIsBackendOff(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, committedSearch]);

  const executeFetch = useCallback(async () => {
    const sequence = ++loadSequence.current;
    try {
      const response = await fetchWaitlist(committedSearch);
      if (sequence !== loadSequence.current) return;
      setWaitlistUsers(response?.data?.data || []);
      setIsBackendOff(false);
    } catch (error) {
      if (sequence !== loadSequence.current) return;
      if (isBackendConnectionError(error)) {
        setIsBackendOff(true);
        setWaitlistUsers([]);
      } else {
        notifyError(error?.message || 'Failed to load waitlist.');
      }
    } finally {
      if (sequence === loadSequence.current) {
        setLoading(false);
      }
    }
  }, [committedSearch]);

  useEffect(() => {
    let active = true;
    const sequence = ++loadSequence.current;

    const load = async () => {
      try {
        const response = await fetchWaitlist(committedSearch);
        if (!active || sequence !== loadSequence.current) return;
        setWaitlistUsers(response?.data?.data || []);
        setIsBackendOff(false);
      } catch (error) {
        if (!active || sequence !== loadSequence.current) return;
        if (isBackendConnectionError(error)) {
          setIsBackendOff(true);
          setWaitlistUsers([]);
        } else {
          notifyError(error?.message || 'Failed to load waitlist.');
        }
      } finally {
        if (active && sequence === loadSequence.current) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [committedSearch, refreshTick]);

  const totalRecords = waitlistUsers.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;
  const validPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (validPage - 1) * itemsPerPage;
    return waitlistUsers.slice(start, start + itemsPerPage);
  }, [waitlistUsers, validPage, itemsPerPage]);

  const handleImmediateSearch = (e) => {
    e?.preventDefault();
    const trimmed = searchInput.trim();
    setCurrentPage(1);
    setLoading(true);
    setIsBackendOff(false);
    if (trimmed === committedSearch) {
      setRefreshTick((t) => t + 1);
    } else {
      setCommittedSearch(trimmed);
    }
  };

  const handleClearSearch = () => {
    const needsCommitReset = committedSearch !== '';
    setSearchInput('');
    setCurrentPage(1);
    setIsBackendOff(false);
    if (needsCommitReset) {
      setCommittedSearch('');
      setLoading(true);
    }
  };

  const handleOpenRejectModal = (user) => {
    setSelectedUserForReject(user);
    setRejectReason('');
  };

  const handleCloseRejectModal = () => {
    if (rejecting) return;
    setSelectedUserForReject(null);
    setRejectReason('');
  };

  const handleApprove = async (id) => {
    if (approvingId || rejecting) return;
    setApprovingId(id);
    try {
      await approveWaitlist(id);
      notifySuccess('Account approved successfully.');
      await executeFetch();
    } catch (error) {
      notifyError(error?.message || 'Failed to approve user.');
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim() || rejecting || !selectedUserForReject) return;

    setRejecting(true);
    try {
      await rejectWaitlist(selectedUserForReject.id, rejectReason.trim());
      setSelectedUserForReject(null);
      setRejectReason('');
      notifySuccess('Account rejected successfully.');
      await executeFetch();
    } catch (error) {
      notifyError(error?.message || 'Failed to reject user.');
    } finally {
      setRejecting(false);
    }
  };

  const busy = rejecting || Boolean(approvingId);

  return (
    <div className="min-h-screen bg-[#f7f3f3] flex font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        {/* ── A. Top Header Card (Aligned with EditCatalog.jsx) ── */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#222222]">Waitlist</h1>
            <p className="text-sm text-[#666666] mt-0.5">
              Review and verify pending student and faculty account registrations.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-3.5 py-1.5 rounded-full bg-[#f7f3f3] border border-[#d3d3d3] font-semibold text-[#550000]">
              Pending Verification: {isBackendOff ? 0 : totalRecords}
            </span>
          </div>
        </div>

        {/* ── B. Search Toolbar Card ── */}
        <form
          onSubmit={handleImmediateSearch}
          className="bg-white rounded-2xl border border-[#d3d3d3] p-3.5 sm:p-4 shadow-sm mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="relative flex-1 sm:max-w-md">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <IconSearch />
            </div>
            <input
              id="waitlist-search-input"
              type="text"
              disabled={busy}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by full name, email, or employee/ID no..."
              className="w-full border border-[#d3d3d3] rounded-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-white text-[#222222] placeholder-gray-400 focus:ring-1 focus:ring-[#550000] focus:border-[#550000] focus:outline-none transition-all"
              aria-label="Search waitlist users"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                aria-label="Clear search text"
              >
                <IconClose />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {committedSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                disabled={busy}
                className="px-4 py-2 bg-white border border-[#d3d3d3] hover:border-[#550000] text-[#550000] hover:bg-[#550000]/5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                Clear Filter
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 bg-[#550000] hover:bg-[#3a0000] text-white rounded-full text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              Search
            </button>
          </div>
        </form>

        {/* Sub-bar: Results Count Indicator */}
        {!isBackendOff && !loading && (
          <div className="flex items-center justify-between text-xs text-[#666666] px-1 mb-4">
            <span>
              Showing <strong className="text-[#222222]">{totalRecords}</strong>{' '}
              pending {totalRecords === 1 ? 'account' : 'accounts'}
            </span>
            {committedSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="font-semibold text-[#550000] hover:text-[#a12f2f] underline cursor-pointer"
              >
                Reset search
              </button>
            )}
          </div>
        )}

        {/* ── C. Offline / Skeleton / Waitlist Table ── */}
        {isBackendOff ? (
          <AdminOfflineIndicator message="Cannot retrieve waitlist users. Server connection offline." />
        ) : loading ? (
          <AdminTableSkeleton columns={WAITLIST_SKELETON_COLUMNS} rows={8} />
        ) : (
          <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-sm overflow-hidden mb-8">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left min-w-[960px]">
                <thead>
                  <tr className="bg-[#550000] text-white uppercase text-xs font-bold tracking-wider">
                    <th scope="col" className="py-3.5 px-4 text-left font-bold min-w-[180px]">
                      FULL NAME
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold min-w-[200px]">
                      EMAIL
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold w-36 whitespace-nowrap">
                      EMPLOYEE NO.
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold min-w-[180px]">
                      ADDRESS
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold w-40">
                      DEPARTMENT
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-center font-bold w-44 whitespace-nowrap">
                      ACTION
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {paginatedUsers.length > 0 ? (
                    paginatedUsers.map((user) => (
                      <tr key={user.id} className="bg-white hover:bg-[#faf8f8] transition-colors">
                        <td className="py-4 px-4 text-sm font-bold text-[#222222]">
                          {user.fullName || '—'}
                        </td>
                        <td className="py-4 px-4 text-xs sm:text-sm text-[#444444]">
                          {user.email || '—'}
                        </td>
                        <td className="py-4 px-4 font-mono font-bold text-xs text-[#550000] whitespace-nowrap">
                          {user.employeeNo || '—'}
                        </td>
                        <td className="py-4 px-4 text-xs sm:text-sm text-[#444444]">
                          {user.address || '—'}
                        </td>
                        <td className="py-4 px-4 text-xs sm:text-sm text-[#444444]">
                          {user.department || '—'}
                        </td>
                        <td className="py-4 px-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center justify-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleOpenRejectModal(user)}
                              className="border border-rose-600 text-rose-600 hover:bg-rose-600 hover:text-white px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleApprove(user.id)}
                              className="border border-[#550000] bg-[#550000] hover:bg-[#3a0000] text-white px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                            >
                              {approvingId === user.id ? 'Approving…' : 'Approve'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-12 px-4 text-center bg-white">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <IconEmpty />
                          <p className="text-base font-semibold text-[#222222] m-0">
                            No waitlist users found
                          </p>
                          <p className="text-xs text-[#666666] m-0 max-w-md">
                            {committedSearch
                              ? 'Try adjusting your keyword search or clearing the active filter.'
                              : 'All pending registration requests have been reviewed.'}
                          </p>
                          {committedSearch && (
                            <button
                              type="button"
                              onClick={handleClearSearch}
                              className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                            >
                              Clear search
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <AdminPaginationFooter
              currentPage={validPage}
              totalPages={totalPages}
              totalRecords={totalRecords}
              itemsPerPage={itemsPerPage}
              onPageChange={(page) => setCurrentPage(page)}
              onItemsPerPageChange={(newSize) => {
                setItemsPerPage(newSize);
                const newTotalPages = Math.ceil(totalRecords / newSize) || 1;
                setCurrentPage((prev) => Math.min(prev, newTotalPages));
              }}
              idPrefix="waitlist"
            />
          </div>
        )}

        {/* ── Reject User Modal Overlay ── */}
        {selectedUserForReject && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="waitlist-reject-title"
            onClick={handleCloseRejectModal}
          >
            <div
              className="bg-white rounded-3xl border border-[#d3d3d3] max-w-md w-full p-6 sm:p-7 shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Icon */}
              <button
                type="button"
                onClick={handleCloseRejectModal}
                disabled={rejecting}
                aria-label="Close rejection dialog"
                className="absolute top-5 right-5 text-[#666666] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#f0f0f0] transition-colors cursor-pointer"
              >
                <IconClose className="w-5 h-5" />
              </button>

              {/* Modal Title */}
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-7 h-7 rounded-full bg-[#550000] text-white flex items-center justify-center text-xs font-bold">
                  ✕
                </div>
                <h2 id="waitlist-reject-title" className="text-xl font-bold text-[#550000] m-0">
                  Reject User
                </h2>
              </div>

              {/* User Summary Pill Box */}
              <div className="bg-[#f7f3f3] border border-[#e5dede] rounded-2xl p-4 flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#550000] text-white font-bold flex items-center justify-center text-sm shrink-0">
                  {selectedUserForReject.initials}
                </div>
                <div className="flex flex-col text-xs min-w-0">
                  <span className="text-[#666666] font-semibold">User Name:</span>
                  <span className="font-bold text-[#222222] text-sm truncate">
                    {selectedUserForReject.fullName}
                  </span>
                  <span className="text-[#666666] font-semibold mt-1">User Email:</span>
                  <span className="font-medium text-[#444444] truncate">
                    {selectedUserForReject.email}
                  </span>
                </div>
              </div>

              {/* Reason Input */}
              <div className="mb-6">
                <label
                  htmlFor="waitlist-rejection-reason"
                  className="block text-xs font-bold text-[#222222] mb-1.5"
                >
                  Reason (required):
                </label>
                <textarea
                  id="waitlist-rejection-reason"
                  rows={4}
                  disabled={rejecting}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Enter the reason for rejecting this user account..."
                  className="w-full p-3.5 bg-[#f4f4f4] border border-[#d3d3d3] rounded-2xl text-xs sm:text-sm text-[#222222] focus:outline-none focus:border-[#550000]"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseRejectModal}
                  disabled={rejecting}
                  className="px-5 py-2 rounded-full border border-[#d3d3d3] text-xs font-semibold text-[#222222] hover:bg-[#f7f3f3] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={rejecting || !rejectReason.trim()}
                  className="px-6 py-2 rounded-full bg-[#550000] hover:bg-[#3a0000] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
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
