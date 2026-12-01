import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminOfflineIndicator from '../../components/admin/AdminOfflineIndicator';
import AdminTableSkeleton from '../../components/admin/AdminTableSkeleton';
import AdminFilterToolbar from '../../components/admin/AdminFilterToolbar';
import AdminPaginationFooter from '../../components/admin/AdminPaginationFooter';
import {
  isBackendConnectionError,
  matchesCourseFilter,
  normalizeCourseCode,
  unwrapApiArray,
} from '../../components/admin/adminRequestHelpers';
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

const WAITLIST_SORT_OPTIONS = [
  'Newest First',
  'Queue Order (Oldest First)',
  'Name: A to Z',
  'Name: Z to A',
];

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
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [courseFilter, setCourseFilter] = useState('All Courses');
  const [departmentFilter, setDepartmentFilter] = useState('All Departments');
  const [sortBy, setSortBy] = useState('Newest First');

  const [selectedUserForReject, setSelectedUserForReject] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [approvingId, setApprovingId] = useState(null);

  const [waitlistUsers, setWaitlistUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [isBackendOff, setIsBackendOff] = useState(false);

  const loadSequence = useRef(0);

  const executeFetch = useCallback(async () => {
    const sequence = ++loadSequence.current;
    try {
      const response = await fetchWaitlist();
      if (sequence !== loadSequence.current) return;
      setWaitlistUsers(unwrapApiArray(response));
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
  }, []);

  useEffect(() => {
    let active = true;
    const sequence = ++loadSequence.current;

    const load = async () => {
      try {
        const response = await fetchWaitlist();
        if (!active || sequence !== loadSequence.current) return;
        setWaitlistUsers(unwrapApiArray(response));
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
  }, []);

  const availableCourses = useMemo(() => {
    const courseSet = new Set(['BSCS', 'BSIT', 'BSIS']);
    waitlistUsers.forEach((user) => {
      const normalized = normalizeCourseCode(user?.course);
      if (normalized) courseSet.add(normalized);
    });
    return ['All Courses', ...Array.from(courseSet)];
  }, [waitlistUsers]);

  const availableDepartments = useMemo(() => {
    const deptSet = new Set();
    waitlistUsers.forEach((user) => {
      const dept = String(user?.department || '').trim();
      if (dept) deptSet.add(dept);
    });
    return ['All Departments', ...Array.from(deptSet).sort((a, b) => a.localeCompare(b))];
  }, [waitlistUsers]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = waitlistUsers.filter((user) => {
      if (roleFilter !== 'All Roles') {
        if (String(user?.role || '').trim().toLowerCase() !== roleFilter.toLowerCase()) {
          return false;
        }
      }

      if (roleFilter.toLowerCase() !== 'faculty' && courseFilter !== 'All Courses') {
        if (!matchesCourseFilter(user?.course, courseFilter)) {
          return false;
        }
      }

      if (departmentFilter !== 'All Departments') {
        if (String(user?.department || '').trim().toLowerCase() !== departmentFilter.toLowerCase()) {
          return false;
        }
      }

      if (query) {
        const matchesSearch = [
          user?.fullName,
          user?.email,
          user?.employeeNo,
          user?.department,
          user?.course,
          user?.address,
          user?.role,
        ].some((val) => val !== null && val !== undefined && String(val).toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'Queue Order (Oldest First)') {
        return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
      }
      if (sortBy === 'Name: A to Z') {
        return String(a.fullName || '').localeCompare(String(b.fullName || ''), undefined, { sensitivity: 'base' });
      }
      if (sortBy === 'Name: Z to A') {
        return String(b.fullName || '').localeCompare(String(a.fullName || ''), undefined, { sensitivity: 'base' });
      }
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [waitlistUsers, searchQuery, roleFilter, courseFilter, departmentFilter, sortBy]);

  const totalRecords = filteredUsers.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;
  const validPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (validPage - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, validPage, itemsPerPage]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    roleFilter !== 'All Roles' ||
    courseFilter !== 'All Courses' ||
    departmentFilter !== 'All Departments' ||
    sortBy !== 'Newest First';

  const handleClearFilters = () => {
    setSearchQuery('');
    setRoleFilter('All Roles');
    setCourseFilter('All Courses');
    setDepartmentFilter('All Departments');
    setSortBy('Newest First');
    setCurrentPage(1);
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

  const waitlistFilters = [
    {
      id: 'waitlist-role-filter',
      label: 'Role',
      value: roleFilter,
      options: ['All Roles', 'Student', 'Faculty'],
      isActive: roleFilter !== 'All Roles',
      onChange: (value) => {
        setRoleFilter(value);
        if (value.toLowerCase() === 'faculty') {
          setCourseFilter('All Courses');
        }
        setCurrentPage(1);
      },
    },
    ...(roleFilter.toLowerCase() !== 'faculty'
      ? [
          {
            id: 'waitlist-course-filter',
            label: 'Course',
            value: courseFilter,
            options: availableCourses,
            isActive: courseFilter !== 'All Courses',
            onChange: (value) => {
              setCourseFilter(value);
              setCurrentPage(1);
            },
          },
        ]
      : []),
    {
      id: 'waitlist-department-filter',
      label: 'Department',
      value: departmentFilter,
      options: availableDepartments,
      maxWidthClass: 'w-44 max-w-[45vw] truncate',
      isActive: departmentFilter !== 'All Departments',
      onChange: (value) => {
        setDepartmentFilter(value);
        setCurrentPage(1);
      },
    },
  ];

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
              Pending Verification: {isBackendOff ? 0 : waitlistUsers.length}
            </span>
          </div>
        </div>

        {/* ── B. Filter & Right-Aligned Search Toolbar ── */}
        <AdminFilterToolbar
          filters={waitlistFilters}
          sortOptions={WAITLIST_SORT_OPTIONS}
          sortValue={sortBy}
          onSortChange={(value) => {
            setSortBy(value);
            setCurrentPage(1);
          }}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          searchValue={searchQuery}
          onSearchChange={(value) => {
            setSearchQuery(value);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search by name, email, ID no., or department..."
          searchAriaLabel="Search waitlist users"
          searchInputId="waitlist-search-input"
          sortSelectId="waitlist-sort-select"
          disabled={busy}
        />

        {/* Sub-bar: Results Count Indicator */}
        {!isBackendOff && !loading && (
          <div className="flex items-center justify-between text-xs text-[#666666] px-1 mb-4">
            <span>
              Showing <strong className="text-[#222222]">{totalRecords}</strong>{' '}
              pending {totalRecords === 1 ? 'account' : 'accounts'}
              {waitlistUsers.length !== totalRecords && (
                <span> of {waitlistUsers.length}</span>
              )}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-semibold text-[#550000] hover:text-[#a12f2f] underline cursor-pointer"
              >
                Reset all filters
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
                            {hasActiveFilters
                              ? 'Try adjusting your keyword search or clearing the active filters.'
                              : 'All pending registration requests have been reviewed.'}
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              onClick={handleClearFilters}
                              className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                            >
                              Clear all filters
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
