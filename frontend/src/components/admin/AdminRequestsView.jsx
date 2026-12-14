import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminOfflineIndicator from './AdminOfflineIndicator';
import AdminTableSkeleton from './AdminTableSkeleton';
import AdminFilterToolbar from './AdminFilterToolbar';
import StatusFolderTabs from './StatusFolderTabs';
import AdminRequestTable from './AdminRequestTable';
import AdminRequestDetailsModal from './AdminRequestDetailsModal';
import UpdateRequestStatusModal from './UpdateRequestStatusModal';
import CancellationReasonModal from './CancellationReasonModal';
import ReturnConfirmationModal from './ReturnConfirmationModal';
import RejectionReasonModal from './RejectionReasonModal';
import {
  buildRequestFilterControls,
  buildStatusFolderTabs,
  filterAndSortRequests,
  getDefaultRequestFilters,
  hasModifiedRequestFilters,
  isBackendConnectionError,
  isPendingRequestStatus,
  REQUEST_TABLE_SKELETON_COLUMNS,
  unwrapApiArray,
} from './adminRequestHelpers';
import { notifyError, notifySuccess } from '../../services/adminNotifications';
import {
  archiveAdminRequest,
  fetchAdminRequests,
  updateAdminRequestProgress,
} from '../../services/api';
import {
  deriveRequestsByType,
  deriveRequestStatusCounts,
  fetchWithAdminCache,
  getAdminCacheEntry,
  invalidateAdminCache,
} from '../../utils/adminCache';
import {
  getAdminReadSet,
  markAdminItemRead,
  markAdminItemUnread,
} from '../../utils/adminReadState';

/**
 * AdminRequestsView Component
 *
 * Unified view for managing active Resource and Equipment requests.
 * Uses the centralized TTL-based Admin Cache for instant tab switching,
 * supports read/unread row tracking, divided Sort controls, Start Date sort,
 * and the Rejection Reason pop-up workflow.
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
  const initialCacheEntry = getAdminCacheEntry('requests:all');

  const [activeTab, setActiveTab] = useState('All Request');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState(() => getDefaultRequestFilters(requestType));

  const [allTypeRequests, setAllTypeRequests] = useState(() =>
    initialCacheEntry ? deriveRequestsByType(initialCacheEntry.value, requestType) : []
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [loading, setLoading] = useState(() => !initialCacheEntry);
  const [isBackendOff, setIsBackendOff] = useState(false);
  const [saving, setSaving] = useState(false);
  const [readIds, setReadIds] = useState(() => getAdminReadSet());

  const [detailsRequest, setDetailsRequest] = useState(null);
  const [updatingRequest, setUpdatingRequest] = useState(null);
  const [cancellationRequest, setCancellationRequest] = useState(null);
  const [returnConfirmationRequest, setReturnConfirmationRequest] = useState(null);
  const [rejectionRequest, setRejectionRequest] = useState(null);

  const loadSequence = useRef(0);

  const executeFetch = useCallback(
    async ({ force = false } = {}) => {
      const sequence = ++loadSequence.current;
      try {
        const allRows = await fetchWithAdminCache(
          'requests:all',
          async () => {
            const response = await fetchAdminRequests('all');
            return unwrapApiArray(response);
          },
          { force }
        );
        if (sequence !== loadSequence.current) return null;
        const typeRows = deriveRequestsByType(allRows, requestType);
        setAllTypeRequests(typeRows);
        setIsBackendOff(false);
        return typeRows;
      } catch (error) {
        if (sequence !== loadSequence.current) return null;
        if (isBackendConnectionError(error)) {
          setIsBackendOff(true);
          setAllTypeRequests([]);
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
    [requestType]
  );

  useEffect(() => {
    const entry = getAdminCacheEntry('requests:all');
    if (entry?.isFresh) return undefined;
    const load = async () => {
      await executeFetch();
    };
    load();
    return undefined;
  }, [requestType, executeFetch]);

  const counts = useMemo(
    () => deriveRequestStatusCounts(allTypeRequests),
    [allTypeRequests]
  );

  const requests = useMemo(() => {
    if (activeTab === 'All Request') return allTypeRequests;
    return allTypeRequests.filter(
      (row) => String(row?.progress || row?.status || '').toLowerCase() === activeTab.toLowerCase()
    );
  }, [allTypeRequests, activeTab]);

  const folderTabs = useMemo(
    () => buildStatusFolderTabs(counts, allTypeRequests.length),
    [counts, allTypeRequests.length]
  );

  const filteredRequests = useMemo(
    () => filterAndSortRequests(requests, requestType, filters, searchQuery),
    [requests, requestType, filters, searchQuery]
  );

  const totalRecords = filteredRequests.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;
  const validPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedRequests = useMemo(() => {
    const start = (validPage - 1) * itemsPerPage;
    return filteredRequests.slice(start, start + itemsPerPage);
  }, [filteredRequests, validPage, itemsPerPage]);

  const handleSelectTab = (nextTab) => {
    if (saving || nextTab === activeTab) return;
    setActiveTab(nextTab);
    setCurrentPage(1);
    setIsBackendOff(false);
  };

  const handlePatchFilters = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
  }, []);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setFilters(getDefaultRequestFilters(requestType));
    setCurrentPage(1);
    if (activeTab !== 'All Request') {
      setActiveTab('All Request');
      setIsBackendOff(false);
    }
  };

  const hasToolbarFilters = hasModifiedRequestFilters(requestType, filters, searchQuery);
  const hasActiveFilters = activeTab !== 'All Request' || hasToolbarFilters;

  const toolbarConfig = useMemo(
    () =>
      buildRequestFilterControls({
        requestType,
        rows: requests,
        filters,
        onPatchFilters: handlePatchFilters,
        idPrefix,
        includeStartDate: true,
      }),
    [requestType, requests, filters, handlePatchFilters, idPrefix]
  );

  const handleRowClick = (row) => {
    setReadIds(markAdminItemRead('request', row.id));
    setDetailsRequest(row);
  };

  const handleMarkUnread = (row) => {
    setReadIds(markAdminItemUnread('request', row.id));
    setDetailsRequest(null);
  };

  const saveProgress = async (
    row,
    progress,
    remarks = '',
    returnConfirmed = false,
    rejectionReason = ''
  ) => {
    setSaving(true);
    try {
      await updateAdminRequestProgress(
        row.id,
        progress,
        remarks,
        row.progress,
        returnConfirmed,
        rejectionReason
      );
      notifySuccess('Request status updated successfully.');
      invalidateAdminCache(['requests:all', 'archived:all', 'dashboard:']);
      window.dispatchEvent(new Event('erams:requests-updated'));
      const refreshedRows = await executeFetch({ force: true });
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

    if (newStatus === 'Rejected' && !isPendingRequestStatus(row)) {
      setUpdatingRequest(null);
      notifyError('Only pending requests can be rejected.');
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

    if (newStatus === 'Rejected') {
      setUpdatingRequest(null);
      setRejectionRequest(row);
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
      invalidateAdminCache(['requests:all', 'archived:all', 'dashboard:']);
      window.dispatchEvent(new Event('erams:requests-updated'));
      if (detailsRequest && detailsRequest.id === id) {
        setDetailsRequest(null);
      }
      await executeFetch({ force: true });
    } catch (error) {
      notifyError(error?.message || 'Failed to archive request.');
    } finally {
      setSaving(false);
    }
  };

  const hasNestedModalOpen = Boolean(
    updatingRequest || cancellationRequest || returnConfirmationRequest || rejectionRequest
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7f3f3] flex font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto overflow-x-hidden">
        {/* ── A. Top Header Card (Aligned with EditCatalog.jsx) ── */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-[#222222]">{title}</h1>
            <p className="text-sm text-[#666666] mt-0.5">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-3.5 py-1.5 rounded-full bg-[#f7f3f3] border border-[#d3d3d3] font-semibold text-[#550000]">
              Total Active: {isBackendOff ? 0 : folderTabs[0]?.count ?? 0}
            </span>
          </div>
        </div>

        {/* ── B. Filter & Right-Aligned Reset + Search Toolbar ── */}
        <AdminFilterToolbar
          filters={toolbarConfig.filters}
          dividedSort={toolbarConfig.dividedSort}
          afterSortFilters={toolbarConfig.afterSortFilters}
          hasActiveFilters={hasToolbarFilters}
          onClearFilters={handleClearFilters}
          searchValue={searchQuery}
          onSearchChange={handleSearchChange}
          searchPlaceholder={searchPlaceholder}
          searchAriaLabel={`Search ${title.toLowerCase()}`}
          searchInputId={`${idPrefix}-search-input`}
          disabled={saving}
        />

        {/* Sub-bar: Results Count Indicator */}
        {!isBackendOff && !loading && (
          <div className="flex items-center justify-between text-xs text-[#666666] px-1 mb-4">
            <span>
              Showing <strong className="text-[#222222]">{totalRecords}</strong>{' '}
              {totalRecords === 1 ? 'request' : 'requests'}
              {requests.length !== totalRecords && (
                <span> of {requests.length}</span>
              )}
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
                onRowClick={handleRowClick}
                readIds={readIds}
                readScope="request"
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
                  const isConcluded = ['Returned', 'Cancelled', 'Rejected'].includes(row.progress);
                  return (
                    <>
                      <button
                        type="button"
                        disabled={saving || isConcluded}
                        onClick={(e) => {
                          e.stopPropagation();
                          setUpdatingRequest(row);
                        }}
                        className={`px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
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
                        className={`px-2.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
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
        onMarkUnread={handleMarkUnread}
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

      {/* ── H. Rejection Reason Modal ── */}
      {rejectionRequest && (
        <RejectionReasonModal
          request={rejectionRequest}
          requestType={requestType}
          saving={saving}
          onClose={() => !saving && setRejectionRequest(null)}
          onConfirm={async (combinedReason) => {
            try {
              await saveProgress(rejectionRequest, 'Rejected', '', false, combinedReason);
              setRejectionRequest(null);
            } catch (error) {
              notifyError(error?.message || 'Failed to reject request.');
            }
          }}
        />
      )}
    </div>
  );
}
