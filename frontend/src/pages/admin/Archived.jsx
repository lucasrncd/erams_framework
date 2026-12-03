import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminOfflineIndicator from '../../components/admin/AdminOfflineIndicator';
import AdminTableSkeleton from '../../components/admin/AdminTableSkeleton';
import AdminFilterToolbar from '../../components/admin/AdminFilterToolbar';
import AdminRequestTable from '../../components/admin/AdminRequestTable';
import AdminRequestDetailsModal from '../../components/admin/AdminRequestDetailsModal';
import {
  buildRequestFilterControls,
  filterAndSortRequests,
  getDefaultRequestFilters,
  hasModifiedRequestFilters,
  isBackendConnectionError,
  REQUEST_TABLE_SKELETON_COLUMNS,
  unwrapApiArray,
} from '../../components/admin/adminRequestHelpers';
import { notifyError, notifySuccess } from '../../services/adminNotifications';
import { fetchArchivedRequests, restoreAdminRequest } from '../../services/api';
import {
  fetchWithAdminCache,
  getAdminCacheEntry,
  invalidateAdminCache,
} from '../../utils/adminCache';
import {
  getAdminReadSet,
  markAdminItemRead,
  markAdminItemUnread,
} from '../../utils/adminReadState';

function IconBook() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function IconEquipment() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

export default function Archived() {
  const initialCacheEntry = getAdminCacheEntry('archived:all');

  const [activeSubTab, setActiveSubTab] = useState('resources');
  const requestType = activeSubTab === 'equipment' ? 'equipment' : 'resource';

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState(() => getDefaultRequestFilters('resource'));

  const [archivedByType, setArchivedByType] = useState(() =>
    initialCacheEntry?.value || { resource: [], equipment: [] }
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [loading, setLoading] = useState(() => !initialCacheEntry);
  const [isBackendOff, setIsBackendOff] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [readIds, setReadIds] = useState(() => getAdminReadSet());
  const [detailsRequest, setDetailsRequest] = useState(null);

  const loadSequence = useRef(0);

  const executeFetch = useCallback(async ({ force = false } = {}) => {
    const sequence = ++loadSequence.current;
    try {
      const grouped = await fetchWithAdminCache(
        'archived:all',
        async () => {
          const [resResp, eqResp] = await Promise.all([
            fetchArchivedRequests('resource'),
            fetchArchivedRequests('equipment'),
          ]);
          return {
            resource: unwrapApiArray(resResp),
            equipment: unwrapApiArray(eqResp),
          };
        },
        { force }
      );
      if (sequence !== loadSequence.current) return;
      setArchivedByType(grouped);
      setIsBackendOff(false);
    } catch (error) {
      if (sequence !== loadSequence.current) return;
      if (isBackendConnectionError(error)) {
        setIsBackendOff(true);
        setArchivedByType({ resource: [], equipment: [] });
      } else {
        notifyError(error?.message || 'Failed to load archived requests.');
      }
    } finally {
      if (sequence === loadSequence.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const entry = getAdminCacheEntry('archived:all');
    if (entry?.isFresh) return undefined;
    const load = async () => {
      await executeFetch();
    };
    load();
    return undefined;
  }, [executeFetch]);

  const currentTypeRows = useMemo(
    () => archivedByType[requestType] || [],
    [archivedByType, requestType]
  );
  const resourceCount = archivedByType.resource.length;
  const equipmentCount = archivedByType.equipment.length;

  const filteredArchived = useMemo(
    () => filterAndSortRequests(currentTypeRows, requestType, filters, searchQuery),
    [currentTypeRows, requestType, filters, searchQuery]
  );

  const totalRecords = filteredArchived.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;
  const validPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedArchived = useMemo(() => {
    const start = (validPage - 1) * itemsPerPage;
    return filteredArchived.slice(start, start + itemsPerPage);
  }, [filteredArchived, validPage, itemsPerPage]);

  const handleSubTabChange = (nextTab) => {
    if (restoring || nextTab === activeSubTab) return;
    const nextType = nextTab === 'equipment' ? 'equipment' : 'resource';
    setActiveSubTab(nextTab);
    setFilters(getDefaultRequestFilters(nextType));
    setSearchQuery('');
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
  };

  const hasActiveFilters = hasModifiedRequestFilters(requestType, filters, searchQuery);

  const toolbarConfig = useMemo(
    () =>
      buildRequestFilterControls({
        requestType,
        rows: currentTypeRows,
        filters,
        onPatchFilters: handlePatchFilters,
        idPrefix: `archived-${requestType}`,
        includeStartDate: false,
      }),
    [requestType, currentTypeRows, filters, handlePatchFilters]
  );

  const handleRowClick = (row) => {
    setReadIds(markAdminItemRead('request', row.id));
    setDetailsRequest(row);
  };

  const handleMarkUnread = (row) => {
    setReadIds(markAdminItemUnread('request', row.id));
    setDetailsRequest(null);
  };

  const handleRestore = async (id) => {
    if (restoring) return;
    setRestoring(true);
    try {
      await restoreAdminRequest(id);
      notifySuccess('Request restored successfully.');
      invalidateAdminCache(['requests:all', 'archived:all', 'dashboard:']);
      window.dispatchEvent(new Event('erams:requests-updated'));
      if (detailsRequest && detailsRequest.id === id) {
        setDetailsRequest(null);
      }
      await executeFetch({ force: true });
    } catch (error) {
      notifyError(error?.message || 'Failed to restore request.');
    } finally {
      setRestoring(false);
    }
  };

  const searchPlaceholder =
    requestType === 'equipment'
      ? 'Search by ID, requestor, equipment name, or model...'
      : 'Search by ID, requestor, resource title, or code...';

  return (
    <div className="min-h-screen bg-[#f7f3f3] flex font-sans antialiased text-[#222222]">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        {/* ── A. Top Header Card (Aligned with EditCatalog.jsx) ── */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#222222]">Archived</h1>
            <p className="text-sm text-[#666666] mt-0.5">
              View concluded resource and equipment requests or restore them to active records.
            </p>
          </div>

          {/* Segmented Switch Capsule matching EditCatalog.jsx */}
          <div className="bg-[#e8e4e4] p-1 rounded-full flex items-center gap-1 border border-[#d3d3d3]">
            <button
              type="button"
              onClick={() => handleSubTabChange('resources')}
              className={
                activeSubTab === 'resources'
                  ? 'bg-[#550000] text-white font-semibold px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-all'
                  : 'text-[#666666] hover:text-[#222222] px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer'
              }
            >
              <IconBook />
              <span>Resources</span>
              <span
                className={
                  activeSubTab === 'resources'
                    ? 'bg-white/20 text-white rounded-full px-2 py-0.5 text-xs font-bold'
                    : 'bg-[#d3d3d3] text-[#555555] rounded-full px-2 py-0.5 text-xs font-bold'
                }
              >
                {isBackendOff ? 0 : resourceCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSubTabChange('equipment')}
              className={
                activeSubTab === 'equipment'
                  ? 'bg-[#550000] text-white font-semibold px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-all'
                  : 'text-[#666666] hover:text-[#222222] px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer'
              }
            >
              <IconEquipment />
              <span>Equipments</span>
              <span
                className={
                  activeSubTab === 'equipment'
                    ? 'bg-white/20 text-white rounded-full px-2 py-0.5 text-xs font-bold'
                    : 'bg-[#d3d3d3] text-[#555555] rounded-full px-2 py-0.5 text-xs font-bold'
                }
              >
                {isBackendOff ? 0 : equipmentCount}
              </span>
            </button>
          </div>
        </div>

        {/* ── B. Dynamic Filter Bar & Right-Aligned Reset + Search Toolbar ── */}
        <AdminFilterToolbar
          filters={toolbarConfig.filters}
          dividedSort={toolbarConfig.dividedSort}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          searchValue={searchQuery}
          onSearchChange={handleSearchChange}
          searchPlaceholder={searchPlaceholder}
          searchAriaLabel={`Search archived ${requestType} requests`}
          searchInputId="archived-search-input"
          disabled={restoring}
        />

        {/* Sub-bar: Results Count Indicator */}
        {!isBackendOff && !loading && (
          <div className="flex items-center justify-between text-xs text-[#666666] px-1 mb-4">
            <span>
              Showing <strong className="text-[#222222]">{totalRecords}</strong>{' '}
              archived {requestType} {totalRecords === 1 ? 'request' : 'requests'}
              {currentTypeRows.length !== totalRecords && (
                <span> of {currentTypeRows.length}</span>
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

        {/* ── C. Offline / Skeleton / Clean Archived Table (NO Folder Tabs) ── */}
        {isBackendOff ? (
          <AdminOfflineIndicator message="Cannot retrieve archived requests. Server connection offline." />
        ) : loading ? (
          <AdminTableSkeleton
            columns={REQUEST_TABLE_SKELETON_COLUMNS}
            rows={8}
            connectedToTabs={false}
          />
        ) : (
          <AdminRequestTable
            requests={paginatedArchived}
            requestType={requestType}
            connectedToTabs={false}
            onRowClick={handleRowClick}
            readIds={readIds}
            readScope="request"
            emptyTitle={`No archived ${requestType} requests found`}
            emptyDescription={
              hasActiveFilters
                ? 'Try adjusting your search terms or clearing the active filters.'
                : `No ${requestType} requests have been archived yet.`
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
            idPrefix="archived"
            renderActions={(row) => (
              <button
                type="button"
                disabled={restoring}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRestore(row.id);
                }}
                className="border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
              >
                Restore
              </button>
            )}
          />
        )}
      </main>

      {/* ── D. Archived Request Details Pop-Up Modal ── */}
      <AdminRequestDetailsModal
        request={detailsRequest}
        requestType={requestType}
        mode="archived"
        saving={restoring}
        onClose={() => setDetailsRequest(null)}
        onMarkUnread={handleMarkUnread}
        onRestore={(id) => handleRestore(id)}
      />
    </div>
  );
}
