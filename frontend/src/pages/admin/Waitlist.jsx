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
import { formatRequestDate } from '../../services/requestDate';
import {
  fetchWithAdminCache,
  getAdminCacheEntry,
  invalidateAdminCache,
} from '../../utils/adminCache';
import {
  getAdminReadSet,
  isAdminItemRead,
  markAdminItemRead,
  markAdminItemUnread,
} from '../../utils/adminReadState';

const WAITLIST_SKELETON_COLUMNS = [
  { key: 'fullName', headerWidth: 'w-24', thClass: 'min-w-[170px]', variant: 'text' },
  { key: 'email', headerWidth: 'w-20', thClass: 'min-w-[220px]', variant: 'text' },
  { key: 'employeeNo', headerWidth: 'w-20', thClass: 'w-32', variant: 'code' },
  { key: 'roleCourse', headerWidth: 'w-20', thClass: 'w-40', variant: 'text' },
  { key: 'department', headerWidth: 'w-20', thClass: 'min-w-[170px]', variant: 'text' },
  { key: 'createdAt', headerWidth: 'w-20', thClass: 'w-36', variant: 'date' },
  { key: 'action', headerWidth: 'w-16', align: 'center', thClass: 'w-40', variant: 'actions' },
];

const WAITLIST_DATE_SORT_OPTIONS = ['Newest', 'Oldest'];
const WAITLIST_USER_SORT_OPTIONS = ['User: A to Z', 'User: Z to A'];

const pickText = (...values) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return '';
};

const normalizeWaitlistUser = (user) => {
  const firstName = pickText(user?.first_name, user?.firstName);
  const lastName = pickText(user?.last_name, user?.lastName);
  const middleName = pickText(user?.middle_name, user?.middleName);
  const extName = pickText(user?.ext_name, user?.extName);
  const composedName = [firstName, middleName, lastName, extName].filter(Boolean).join(' ');
  const fullName = pickText(user?.fullName, composedName);
  const email = pickText(user?.email);
  const schoolEmail = pickText(user?.school_email, user?.schoolEmail);
  const employeeNo = pickText(user?.employeeNo, user?.id_number, user?.idNumber);
  const role = pickText(user?.role);
  const department = pickText(user?.department);
  const college = pickText(user?.college);
  const course = pickText(user?.course);
  const year = pickText(user?.year);
  const block = pickText(user?.block);
  const address = pickText(user?.address);
  const createdAt = pickText(user?.createdAt, user?.created_at);
  const initials = pickText(user?.initials) || [
    firstName.charAt(0),
    lastName.charAt(0),
  ].join('').toUpperCase() || 'US';

  return {
    ...user,
    firstName,
    lastName,
    middleName,
    extName,
    fullName: fullName || '—',
    email,
    schoolEmail,
    employeeNo,
    role,
    department,
    college,
    course,
    year,
    block,
    address,
    createdAt,
    initials,
  };
};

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
  const initialCacheEntry = getAdminCacheEntry('waitlist');

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [courseFilter, setCourseFilter] = useState('All Courses');
  const [departmentFilter, setDepartmentFilter] = useState('All Departments');
  const [dateSort, setDateSort] = useState('Newest');
  const [userSort, setUserSort] = useState('User: A to Z');
  const [activeSortType, setActiveSortType] = useState('date');

  const [detailsUser, setDetailsUser] = useState(null);
  const [selectedUserForReject, setSelectedUserForReject] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [approvingId, setApprovingId] = useState(null);
  const [readIds, setReadIds] = useState(() => getAdminReadSet());

  const [waitlistUsers, setWaitlistUsers] = useState(() =>
    initialCacheEntry ? (Array.isArray(initialCacheEntry.value) ? initialCacheEntry.value : []) : []
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [loading, setLoading] = useState(() => !initialCacheEntry);
  const [isBackendOff, setIsBackendOff] = useState(false);

  const loadSequence = useRef(0);

  const executeFetch = useCallback(async ({ force = false } = {}) => {
    const sequence = ++loadSequence.current;
    try {
      const users = await fetchWithAdminCache(
        'waitlist',
        async () => {
          const response = await fetchWaitlist();
          return unwrapApiArray(response).map(normalizeWaitlistUser);
        },
        { force }
      );
      if (sequence !== loadSequence.current) return;
      setWaitlistUsers(users);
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
    const entry = getAdminCacheEntry('waitlist');
    if (entry?.isFresh) return undefined;
    const load = async () => {
      await executeFetch();
    };
    load();
    return undefined;
  }, [executeFetch]);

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
          user?.firstName,
          user?.lastName,
          user?.email,
          user?.schoolEmail,
          user?.employeeNo,
          user?.department,
          user?.college,
          user?.course,
          user?.year,
          user?.block,
          user?.address,
          user?.role,
        ].some((val) => val !== null && val !== undefined && String(val).toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (activeSortType === 'user') {
        const diff = String(a.fullName || '').localeCompare(
          String(b.fullName || ''),
          undefined,
          { sensitivity: 'base' }
        );
        if (diff !== 0) return userSort === 'User: Z to A' ? -diff : diff;
      }

      if (activeSortType === 'date' && dateSort === 'Oldest') {
        return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
      }

      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [waitlistUsers, searchQuery, roleFilter, courseFilter, departmentFilter, activeSortType, dateSort, userSort]);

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
    activeSortType !== 'date' ||
    dateSort !== 'Newest' ||
    userSort !== 'User: A to Z';

  const handleClearFilters = () => {
    setSearchQuery('');
    setRoleFilter('All Roles');
    setCourseFilter('All Courses');
    setDepartmentFilter('All Departments');
    setDateSort('Newest');
    setUserSort('User: A to Z');
    setActiveSortType('date');
    setCurrentPage(1);
  };

  const handleRowClick = (user) => {
    setReadIds(markAdminItemRead('waitlist', user.id));
    setDetailsUser(user);
  };

  const handleMarkUnread = (user) => {
    setReadIds(markAdminItemUnread('waitlist', user.id));
    setDetailsUser(null);
  };

  const handleOpenRejectModal = (user) => {
    setDetailsUser(null);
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
      if (detailsUser?.id === id) setDetailsUser(null);
      invalidateAdminCache('waitlist');
      window.dispatchEvent(new Event('erams:waitlist-updated'));
      await executeFetch({ force: true });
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
      invalidateAdminCache('waitlist');
      window.dispatchEvent(new Event('erams:waitlist-updated'));
      await executeFetch({ force: true });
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

  const waitlistDividedSort = {
    primary: {
      id: 'waitlist-date-sort',
      ariaLabel: 'Sort waitlist by registration date',
      value: dateSort,
      options: WAITLIST_DATE_SORT_OPTIONS,
      isActive: activeSortType === 'date',
      onChange: (value) => {
        setDateSort(value);
        setActiveSortType('date');
        setCurrentPage(1);
      },
    },
    secondary: {
      id: 'waitlist-user-sort',
      ariaLabel: 'Sort waitlist by user name',
      value: userSort,
      options: WAITLIST_USER_SORT_OPTIONS,
      isActive: activeSortType === 'user',
      onChange: (value) => {
        setUserSort(value);
        setActiveSortType('user');
        setCurrentPage(1);
      },
    },
  };

  const detailsCreated = detailsUser ? formatRequestDate(detailsUser.createdAt) : null;

  return (
    <div className="min-h-screen bg-[#f7f3f3] flex font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        {/* ── A. Top Header Card (Aligned with EditCatalog.jsx) ── */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-[#222222]">Waitlist</h1>
            <p className="text-sm text-[#666666] mt-0.5">
              Review and verify pending student and faculty account registrations.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs shrink-0">
            <span className="px-3.5 py-1.5 rounded-full bg-[#f7f3f3] border border-[#d3d3d3] font-semibold text-[#550000] whitespace-nowrap">
              Pending Verification: {isBackendOff ? 0 : waitlistUsers.length}
            </span>
          </div>
        </div>

        {/* ── B. Filter & Right-Aligned Reset + Search Toolbar ── */}
        <AdminFilterToolbar
          filters={waitlistFilters}
          dividedSort={waitlistDividedSort}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          searchValue={searchQuery}
          onSearchChange={(value) => {
            setSearchQuery(value);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search by name, email, ID no., course, or department..."
          searchAriaLabel="Search waitlist users"
          searchInputId="waitlist-search-input"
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
              <table className="w-full border-collapse text-left min-w-[980px]">
                <thead>
                  <tr className="bg-[#550000] text-white uppercase text-xs font-bold tracking-wider">
                    <th scope="col" className="py-3.5 px-4 text-left font-bold min-w-[170px]">
                      FULL NAME
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold min-w-[220px]">
                      EMAIL
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold w-32 whitespace-nowrap">
                      ID NUMBER
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold w-40">
                      ROLE / COURSE
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold min-w-[170px]">
                      DEPARTMENT
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-left font-bold w-36 whitespace-nowrap">
                      REGISTERED
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-center font-bold w-40 whitespace-nowrap">
                      ACTION
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {paginatedUsers.length > 0 ? (
                    paginatedUsers.map((user) => {
                      const isRead = isAdminItemRead('waitlist', user.id, readIds);
                      const created = formatRequestDate(user.createdAt);
                      const courseLine = [user.course, user.year, user.block].filter(Boolean).join(' ');
                      return (
                        <tr
                          key={user.id}
                          onClick={() => handleRowClick(user)}
                          title="Click to view full registration details"
                          className={`transition-colors cursor-pointer ${
                            isRead
                              ? 'bg-[#f0eeee] hover:bg-[#e7e4e4] text-[#444444]'
                              : 'bg-white hover:bg-[#faf8f8]'
                          }`}
                        >
                          <td className={`py-4 px-4 text-sm ${isRead ? 'text-[#444444]' : 'text-[#222222]'}`}>
                            <div className="font-bold leading-tight">{user.fullName || '—'}</div>
                            <div className="text-[11px] text-[#666666] mt-0.5">
                              {[user.firstName, user.lastName].filter(Boolean).join(' ') || 'Name unavailable'}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs sm:text-sm text-[#444444]">
                            <div className="truncate max-w-[220px]" title={user.email || '—'}>{user.email || '—'}</div>
                            {user.schoolEmail && user.schoolEmail !== user.email && (
                              <div className="text-[11px] text-[#666666] truncate max-w-[220px]" title={user.schoolEmail}>
                                {user.schoolEmail}
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-4 font-mono font-bold text-xs text-[#550000] whitespace-nowrap">
                            {user.employeeNo || '—'}
                          </td>
                          <td className="py-4 px-4 text-xs sm:text-sm text-[#444444]">
                            <div className="font-semibold text-[#222222]">{user.role || '—'}</div>
                            <div className="text-[11px] text-[#666666] mt-0.5">{courseLine || '—'}</div>
                          </td>
                          <td className="py-4 px-4 text-xs sm:text-sm text-[#444444]">
                            <div className="truncate max-w-[180px]" title={user.department || '—'}>{user.department || '—'}</div>
                            {user.college && (
                              <div className="text-[11px] text-[#666666] truncate max-w-[180px]" title={user.college}>
                                {user.college}
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-4 text-xs text-[#444444] whitespace-nowrap">
                            <div className="font-semibold text-[#222222]">{created?.date || '—'}</div>
                            <div className="text-[11px] text-[#666666] mt-0.5">{created?.time || ''}</div>
                          </td>
                          <td
                            className="py-4 px-4 text-center whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center justify-center gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleOpenRejectModal(user)}
                                className="border border-rose-600 text-rose-600 hover:bg-rose-600 hover:text-white px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                              >
                                Reject
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleApprove(user.id)}
                                className="border border-[#550000] bg-[#550000] hover:bg-[#3a0000] text-white px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                              >
                                {approvingId === user.id ? 'Approving…' : 'Approve'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 px-4 text-center bg-white">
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

        {/* ── Waitlist User Full Details Modal ── */}
        {detailsUser && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="waitlist-details-title"
            onClick={() => !busy && setDetailsUser(null)}
          >
            <div
              className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-lg w-full p-6 sm:p-7 flex flex-col gap-5 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header with Mark as Unread before Close */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#f0f0f0]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#550000] text-white font-bold flex items-center justify-center text-sm shrink-0">
                    {detailsUser.initials || 'US'}
                  </div>
                  <div className="min-w-0">
                    <h2 id="waitlist-details-title" className="text-lg font-bold text-[#222222] truncate m-0">
                      {detailsUser.fullName || 'Pending Account'}
                    </h2>
                    <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                      {detailsUser.role || 'User'} • Pending Verification
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleMarkUnread(detailsUser)}
                    className="bg-[#e8e4e4] hover:bg-[#d6d2d2] text-[#444444] text-xs font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                    <span>Mark as Unread</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setDetailsUser(null)}
                    aria-label="Close waitlist details modal"
                    className="text-[#666666] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#f0f0f0] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <IconClose className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Details Body */}
              <div className="bg-[#f7f3f3] border border-[#e5dede] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
                <div>
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    First Name
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222]">
                    {detailsUser.firstName || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    Last Name
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222]">
                    {detailsUser.lastName || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    ID Number
                  </span>
                  <span className="block mt-0.5 text-sm font-bold font-mono text-[#550000]">
                    {detailsUser.employeeNo || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    Role
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222] capitalize">
                    {detailsUser.role || '—'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    Email
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222] break-words">
                    {detailsUser.email || '—'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    School Email
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222] break-words">
                    {detailsUser.schoolEmail || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    Department
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222]">
                    {detailsUser.department || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    College
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222]">
                    {detailsUser.college || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    Course / Year / Block
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222]">
                    {[detailsUser.course, detailsUser.year, detailsUser.block].filter(Boolean).join(' / ') || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    Registered Date
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222]">
                    {detailsCreated ? `${detailsCreated.date} • ${detailsCreated.time}` : '—'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    Address
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold text-[#222222] break-words">
                    {detailsUser.address || '—'}
                  </span>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#f0f0f0]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleOpenRejectModal(detailsUser)}
                    className="border border-rose-600 text-rose-600 hover:bg-rose-600 hover:text-white px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleApprove(detailsUser.id)}
                    className="bg-[#550000] hover:bg-[#3a0000] text-white px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                  >
                    {approvingId === detailsUser.id ? 'Approving…' : 'Approve'}
                  </button>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setDetailsUser(null)}
                  className="border border-[#d3d3d3] bg-white hover:bg-[#f7f3f3] text-[#222222] px-5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                >
                  Close
                </button>
              </div>
            </div>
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
