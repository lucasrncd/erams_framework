import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminOfflineIndicator from './AdminOfflineIndicator';
import AdminTableSkeleton from './AdminTableSkeleton';
import StatusFolderTabs from './StatusFolderTabs';
import AdminRequestTable from './AdminRequestTable';
import AdminRequestDetailsModal from './AdminRequestDetailsModal';
import UpdateRequestStatusModal from './UpdateRequestStatusModal';
import CancellationReasonModal from './CancellationReasonModal';
import ReturnConfirmationModal from './ReturnConfirmationModal';
import {
  buildStatusFolderTabs,
  isBackendConnectionError,
  REQUEST_TABLE_SKELETON_COLUMNS,
} from './adminRequestHelpers';
import { notifyError, notifySuccess } from '../../services/adminNotifications';
import {
  archiveAdminRequest,
  fetchAdminRequestCounts,
  fetchAdminRequests,
  updateAdminRequestProgress,
} from '../../services/api';

function IconSearch({ className = 'w-4 h-4 text-gray-400' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconClose({ className = 'w-4 h-4' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * AdminRequestsView Component
 *
 * Unified view for managing active Resource and Equipment requests.
 * Features EditCatalog-aligned header/toolbar, folder-organizer status tabs,
 * all-gray skeleton loading, backend offline handling, 7-column request table,
 * expanded details pop-up modal, and status update / archive workflows.
 */
export default function AdminRequestsView({
  requestType = 'resource',
  title,
  subtitle,
  searchPlaceholder,
  offlineMessage,
  emptyTitle,
  idPrefix,
}) {
  const [activeTab, setActiveTab] = useState('All Request');
  const [searchInput, setSearchInput] = useState('');
  const [committedSearch, setCommittedSearch] = useState('');

  const [requests, setRequests] = useState([]);
  const [counts, setCounts] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [loading, setLoading] = useState(true);
  const [isBackendOff, setIsBackendOff] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const [detailsRequest, setDetailsRequest] = useState(null);
  const [updatingRequest, setUpdatingRequest] = useState(null);
  const [cancellationRequest, setCancellationRequest] = useState(null);
  const [returnConfirmationRequest, setReturnConfirmationRequest] = useState(null);

  const loadSequence = useRef(0);

  // Debounce live search typing smoothly without skeleton flicker on every keystroke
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

  const executeFetch = useCallback(
    async ({ showSkeleton = false } = {}) => {
      const sequence = ++loadSequence.current;
      if (showSkeleton) {
        setLoading(true);
        setIsBackendOff(false);
      }

      try {
        const [requestsResponse, countsResponse] = await Promise.all([
          fetchAdminRequests(requestType, { status: activeTab, search: committedSearch }),
          fetchAdminRequestCounts(requestType),
        ]);
        if (sequence !== loadSequence.current) return null;
        const rows = requestsResponse?.data?.data || [];
        const nextCounts = countsResponse?.data?.data || {};
        setRequests(rows);
        setCounts(nextCounts);
        setIsBackendOff(false);
        return rows;
      } catch (error) {
        if (sequence !== loadSequence.current) return null;
        if (isBackendConnectionError(error)) {
          setIsBackendOff(true);
          setRequests([]);
        } else {
          notifyError(error?.message || `Failed to load ${requestType} requests.`);
        }
        return null;
      } finally {
        if (sequence === loadSequence.current) {
          setLoading(false);
        }
      }
    },
    [requestType, activeTab, committedSearch]
  );

  useEffect(() => {
    let active = true;
    const sequence = ++loadSequence.current;

    const load = async () => {
      try {
        const [requestsResponse, countsResponse] = await Promise.all([
          fetchAdminRequests(requestType, { status: activeTab, search: committedSearch }),
          fetchAdminRequestCounts(requestType),
        ]);
        if (!active || sequence !== loadSequence.current) return;
        setRequests(requestsResponse?.data?.data || []);
        setCounts(countsResponse?.data?.data || {});
        setIsBackendOff(false);
      } catch (error) {
        if (!active || sequence !== loadSequence.current) return;
        if (isBackendConnectionError(error)) {
          setIsBackendOff(true);
          setRequests([]);
        } else {
          notifyError(error?.message || `Failed to load ${requestType} requests.`);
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
  }, [requestType, activeTab, committedSearch, refreshTick]);

  const folderTabs = useMemo(
    () => buildStatusFolderTabs(counts, requests.length),
    [counts, requests.length]
  );

  const totalRecords = requests.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;
  const validPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedRequests = useMemo(() => {
    const start = (validPage - 1) * itemsPerPage;
    return requests.slice(start, start + itemsPerPage);
  }, [requests, validPage, itemsPerPage]);

  const handleSelectTab = (nextTab) => {
    if (saving || nextTab === activeTab) return;
    setActiveTab(nextTab);
    setCurrentPage(1);
    setLoading(true);
    setIsBackendOff(false);
  };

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

  const handleClearFilters = () => {
    const needsTabReset = activeTab !== 'All Request';
    const needsSearchReset = committedSearch !== '';
    setSearchInput('');
    setCommittedSearch('');
    setActiveTab('All Request');
    setCurrentPage(1);
    setLoading(true);
    setIsBackendOff(false);
    if (!needsTabReset && !needsSearchReset) {
      setRefreshTick((t) => t + 1);
    }
  };

  const hasActiveFilters = activeTab !== 'All Request' || committedSearch !== '';

  const saveProgress = async (row, progress, remarks = '', returnConfirmed = false) => {
    setSaving(true);
    try {
      await updateAdminRequestProgress(row.id, progress, remarks, row.progress, returnConfirmed);
      notifySuccess('Request status updated successfully.');
      window.dispatchEvent(new Event('erams:requests-updated'));
      const refreshedRows = await executeFetch();
      if (detailsRequest && detailsRequest.id === row.id) {
        const updatedRow = refreshedRows?.find((item) => item.id === row.id);
        setDetailsRequest(updatedRow || null);
      }
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmUpdateStatus = async (row, newStatus) => {
    if (saving || !newStatus || newStatus === row.progress) {
      setUpdatingRequest(null);
      return;
    }

    if (newStatus === 'Cancelled') {
      setUpdatingRequest(null);
      setCancellationRequest(row);
      return;
    }

    if (newStatus === 'Returned') {
      setUpdatingRequest(null);
      setReturnConfirmationRequest(row);
      return;
    }

    try {
      await saveProgress(row, newStatus);
      setUpdatingRequest(null);
    } catch (error) {
      notifyError(error?.message || 'Failed to update request status.');
    }
  };

  const handleArchive = async (id) => {
    if (saving) return;
    setSaving(true);
    try {
      await archiveAdminRequest(id);
      notifySuccess('Request archived successfully.');
      window.dispatchEvent(new Event('erams:requests-updated'));
      if (detailsRequest && detailsRequest.id === id) {
        setDetailsRequest(null);
      }
      await executeFetch();
    } catch (error) {
      notifyError(error?.message || 'Failed to archive request.');
    } finally {
      setSaving(false);
    }
  };

  const hasNestedModalOpen = Boolean(
    updatingRequest || cancellationRequest || returnConfirmationRequest
  );

  return (
    <div className="min-h-screen bg-[#f7f3f3] flex font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        {/* ── A. Top Header Card (Aligned with EditCatalog.jsx) ── */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#222222]">{title}</h1>
            <p className="text-sm text-[#666666] mt-0.5">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-3.5 py-1.5 rounded-full bg-[#f7f3f3] border border-[#d3d3d3] font-semibold text-[#550000]">
              Total Active: {isBackendOff ? 0 : folderTabs[0]?.count ?? 0}
            </span>
          </div>
        </div>

        {/* ── B. Search & Filter Toolbar Card ── */}
        <form
          onSubmit={handleImmediateSearch}
          className="bg-white rounded-2xl border border-[#d3d3d3] p-3.5 sm:p-4 shadow-sm mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="relative flex-1 sm:max-w-md">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <IconSearch />
            </div>
            <input
              id={`${idPrefix}-search-input`}
              type="text"
              disabled={saving}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full border border-[#d3d3d3] rounded-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-white text-[#222222] placeholder-gray-400 focus:ring-1 focus:ring-[#550000] focus:border-[#550000] focus:outline-none transition-all"
              aria-label={`Search ${title.toLowerCase()}`}
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  if (committedSearch !== '') {
                    setCommittedSearch('');
                    setCurrentPage(1);
                    setLoading(true);
                    setIsBackendOff(false);
                  }
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                aria-label="Clear search text"
              >
                <IconClose />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                disabled={saving}
                className="px-4 py-2 bg-white border border-[#d3d3d3] hover:border-[#550000] text-[#550000] hover:bg-[#550000]/5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                Clear Filter
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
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
              {totalRecords === 1 ? 'request' : 'requests'}
              {activeTab !== 'All Request' && (
                <span className="ml-1 text-[#550000] font-semibold">({activeTab})</span>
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

        {/* ── C. Offline / Loading Skeleton / Folder Tabs + Table ── */}
        {isBackendOff ? (
          <AdminOfflineIndicator message={offlineMessage} />
        ) : (
          <div>
            <StatusFolderTabs
              tabs={folderTabs}
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              disabled={saving}
            />

            {loading ? (
              <AdminTableSkeleton
                columns={REQUEST_TABLE_SKELETON_COLUMNS}
                rows={8}
                connectedToTabs={true}
              />
            ) : (
              <AdminRequestTable
                requests={paginatedRequests}
                requestType={requestType}
                connectedToTabs={true}
                onRowClick={(row) => setDetailsRequest(row)}
                emptyTitle={emptyTitle}
                emptyDescription={
                  hasActiveFilters
                    ? 'Try adjusting your keyword search or switching to another status folder.'
                    : `No ${requestType} requests have been submitted yet.`
                }
                hasActiveFilters={hasActiveFilters}
                onResetFilters={handleClearFilters}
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
                idPrefix={idPrefix}
                renderActions={(row) => {
                  const isConcluded = ['Returned', 'Cancelled'].includes(row.progress);
                  return (
                    <>
                      <button
                        type="button"
                        disabled={saving || isConcluded}
                        onClick={(e) => {
                          e.stopPropagation();
                          setUpdatingRequest(row);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          saving || isConcluded
                            ? 'border-[#d3d3d3] text-[#aaaaaa] bg-[#f7f3f3] cursor-not-allowed opacity-60'
                            : 'border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white cursor-pointer shadow-2xs'
                        }`}
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        disabled={saving || !isConcluded}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleArchive(row.id);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          saving || !isConcluded
                            ? 'border-[#d3d3d3] text-[#aaaaaa] bg-[#f7f3f3] cursor-not-allowed opacity-60'
                            : 'border-rose-600 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer shadow-2xs'
                        }`}
                      >
                        Archive
                      </button>
                    </>
                  );
                }}
              />
            )}
          </div>
        )}
      </main>

      {/* ── D. Request Details Pop-Up Modal ── */}
      <AdminRequestDetailsModal
        request={detailsRequest}
        requestType={requestType}
        mode="active"
        saving={saving}
        disableEscape={hasNestedModalOpen}
        onClose={() => setDetailsRequest(null)}
        onOpenUpdate={(row) => setUpdatingRequest(row)}
        onArchive={(id) => handleArchive(id)}
      />

      {/* ── E. Update Status Modal ── */}
      {updatingRequest && (
        <UpdateRequestStatusModal
          key={`${updatingRequest.id}-${updatingRequest.progress}`}
          request={updatingRequest}
          requestType={requestType}
          saving={saving}
          onClose={() => !saving && setUpdatingRequest(null)}
          onConfirm={handleConfirmUpdateStatus}
        />
      )}

      {/* ── F. Cancellation Reason Modal ── */}
      {cancellationRequest && (
        <CancellationReasonModal
          onClose={() => setCancellationRequest(null)}
          onConfirm={async (reason) => {
            await saveProgress(cancellationRequest, 'Cancelled', reason);
            setCancellationRequest(null);
          }}
        />
      )}

      {/* ── G. Return Confirmation Modal ── */}
      {returnConfirmationRequest && (
        <ReturnConfirmationModal
          onClose={() => setReturnConfirmationRequest(null)}
          onConfirm={async () => {
            await saveProgress(returnConfirmationRequest, 'Returned', '', true);
            setReturnConfirmationRequest(null);
          }}
        />
      )}
    </div>
  );
}
