import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminOfflineIndicator from '../../components/admin/AdminOfflineIndicator';
import AdminTableSkeleton from '../../components/admin/AdminTableSkeleton';
import AdminRequestTable from '../../components/admin/AdminRequestTable';
import AdminRequestDetailsModal from '../../components/admin/AdminRequestDetailsModal';
import {
  isBackendConnectionError,
  REQUEST_TABLE_SKELETON_COLUMNS,
} from '../../components/admin/adminRequestHelpers';
import { notifyError, notifySuccess } from '../../services/adminNotifications';
import { fetchArchivedRequests, restoreAdminRequest } from '../../services/api';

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

function IconSearch() {
  return (
    <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function Archived() {
  const [activeSubTab, setActiveSubTab] = useState('resources');
  const [searchInput, setSearchInput] = useState('');
  const [committedSearch, setCommittedSearch] = useState('');

  const [archivedItems, setArchivedItems] = useState([]);
  const [resourceCount, setResourceCount] = useState(0);
  const [equipmentCount, setEquipmentCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [loading, setLoading] = useState(true);
  const [isBackendOff, setIsBackendOff] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [detailsRequest, setDetailsRequest] = useState(null);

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
      const [resResp, eqResp] = await Promise.all([
        fetchArchivedRequests('resource', committedSearch),
        fetchArchivedRequests('equipment', committedSearch),
      ]);
      if (sequence !== loadSequence.current) return;
      const resData = resResp?.data?.data || [];
      const eqData = eqResp?.data?.data || [];
      setResourceCount(resData.length);
      setEquipmentCount(eqData.length);
      setArchivedItems(activeSubTab === 'equipment' ? eqData : resData);
      setIsBackendOff(false);
    } catch (error) {
      if (sequence !== loadSequence.current) return;
      if (isBackendConnectionError(error)) {
        setIsBackendOff(true);
        setArchivedItems([]);
      } else {
        notifyError(error?.message || 'Failed to load archived requests.');
      }
    } finally {
      if (sequence === loadSequence.current) {
        setLoading(false);
      }
    }
  }, [activeSubTab, committedSearch]);

  useEffect(() => {
    let active = true;
    const sequence = ++loadSequence.current;

    const load = async () => {
      try {
        const [resResp, eqResp] = await Promise.all([
          fetchArchivedRequests('resource', committedSearch),
          fetchArchivedRequests('equipment', committedSearch),
        ]);
        if (!active || sequence !== loadSequence.current) return;
        const resData = resResp?.data?.data || [];
        const eqData = eqResp?.data?.data || [];
        setResourceCount(resData.length);
        setEquipmentCount(eqData.length);
        setArchivedItems(activeSubTab === 'equipment' ? eqData : resData);
        setIsBackendOff(false);
      } catch (error) {
        if (!active || sequence !== loadSequence.current) return;
        if (isBackendConnectionError(error)) {
          setIsBackendOff(true);
          setArchivedItems([]);
        } else {
          notifyError(error?.message || 'Failed to load archived requests.');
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
  }, [activeSubTab, committedSearch, refreshTick]);

  const totalRecords = archivedItems.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;
  const validPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedArchived = useMemo(() => {
    const start = (validPage - 1) * itemsPerPage;
    return archivedItems.slice(start, start + itemsPerPage);
  }, [archivedItems, validPage, itemsPerPage]);

  const handleSubTabChange = (nextTab) => {
    if (restoring || nextTab === activeSubTab) return;
    setActiveSubTab(nextTab);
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

  const handleRestore = async (id) => {
    if (restoring) return;
    setRestoring(true);
    try {
      await restoreAdminRequest(id);
      notifySuccess('Request restored successfully.');
      window.dispatchEvent(new Event('erams:requests-updated'));
      if (detailsRequest && detailsRequest.id === id) {
        setDetailsRequest(null);
      }
      await executeFetch();
    } catch (error) {
      notifyError(error?.message || 'Failed to restore request.');
    } finally {
      setRestoring(false);
    }
  };

  const requestType = activeSubTab === 'equipment' ? 'equipment' : 'resource';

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
              id="archived-search-input"
              type="text"
              disabled={restoring}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search archived by requestor, email, ID no., or item..."
              className="w-full border border-[#d3d3d3] rounded-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-white text-[#222222] placeholder-gray-400 focus:ring-1 focus:ring-[#550000] focus:border-[#550000] focus:outline-none transition-all"
              aria-label="Search archived requests"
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
                disabled={restoring}
                className="px-4 py-2 bg-white border border-[#d3d3d3] hover:border-[#550000] text-[#550000] hover:bg-[#550000]/5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                Clear Filter
              </button>
            )}
            <button
              type="submit"
              disabled={restoring}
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
              archived {requestType} {totalRecords === 1 ? 'request' : 'requests'}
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
            onRowClick={(row) => setDetailsRequest(row)}
            emptyTitle={`No archived ${requestType} requests found`}
            emptyDescription={
              committedSearch
                ? 'Try adjusting your search terms or clearing the active filter.'
                : `No ${requestType} requests have been archived yet.`
            }
            hasActiveFilters={Boolean(committedSearch)}
            onResetFilters={handleClearSearch}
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
        onRestore={(id) => handleRestore(id)}
      />
    </div>
  );
}
