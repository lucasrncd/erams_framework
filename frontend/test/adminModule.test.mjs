import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Minimal localStorage + window shim for Node test execution
const storageMap = new Map();
globalThis.localStorage = {
  getItem: (key) => (storageMap.has(key) ? storageMap.get(key) : null),
  setItem: (key, val) => storageMap.set(key, String(val)),
  removeItem: (key) => storageMap.delete(key),
  clear: () => storageMap.clear(),
};
globalThis.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => {},
};

const {
  ADMIN_CACHE_TTL,
  clearAdminCache,
  deriveRequestStatusCounts,
  deriveRequestsByType,
  fetchWithAdminCache,
  getAdminCacheEntry,
  getCachedSidebarCounts,
  invalidateAdminCache,
} = await import('../src/utils/adminCache.js');

const {
  getAdminReadSet,
  isAdminItemRead,
  markAdminItemRead,
  markAdminItemUnread,
} = await import('../src/utils/adminReadState.js');

const {
  REJECTION_REASON_OPTIONS,
  buildRequestFilterControls,
  filterAndSortRequests,
  getReturnGracePeriodStatus,
  getDefaultRequestFilters,
  isPendingRequestStatus,
  isReturnPendingStatus,
} = await import('../src/components/admin/adminRequestHelpers.js');

const { allowedRequestStatuses } = await import('../src/services/requestStatus.js');

describe('Admin Module Utilities, Caching, Read State & Filters', () => {
  beforeEach(() => {
    storageMap.clear();
    clearAdminCache();
  });

  test('adminCache deduplicates concurrent fetches and honors TTL + invalidation', async () => {
    assert.equal(ADMIN_CACHE_TTL, 120000);
    let callCount = 0;
    const fetcher = async () => {
      callCount += 1;
      return [
        { id: 1, type: 'resource', progress: 'Pending' },
        { id: 2, type: 'equipment', progress: 'Rejected' },
      ];
    };

    const [a, b] = await Promise.all([
      fetchWithAdminCache('requests:all', fetcher),
      fetchWithAdminCache('requests:all', fetcher),
    ]);

    assert.equal(callCount, 1);
    assert.equal(a.length, 2);
    assert.equal(b.length, 2);

    const entry = getAdminCacheEntry('requests:all');
    assert.equal(entry?.isFresh, true);

    const resourceRows = deriveRequestsByType(entry.value, 'resource');
    const equipmentRows = deriveRequestsByType(entry.value, 'equipment');
    assert.equal(resourceRows.length, 1);
    assert.equal(equipmentRows.length, 1);
    assert.equal(deriveRequestStatusCounts(equipmentRows).Rejected, 1);

    const sidebar = getCachedSidebarCounts();
    assert.equal(sidebar.resource, 1);
    assert.equal(sidebar.equipment, 1);

    invalidateAdminCache('requests:all');
    assert.equal(getAdminCacheEntry('requests:all'), null);
  });

  test('adminReadState namespaces by admin ID and toggles read/unread cleanly', () => {
    localStorage.setItem('user_profile', JSON.stringify({ id: 'admin-42', role: 'admin' }));

    assert.equal(isAdminItemRead('request', 101), false);
    const afterRead = markAdminItemRead('request', 101);
    assert.equal(isAdminItemRead('request', 101, afterRead), true);
    assert.equal(storageMap.has('erams_admin_read_admin-42'), true);

    const afterUnread = markAdminItemUnread('request', 101);
    assert.equal(isAdminItemRead('request', 101, afterUnread), false);
    assert.equal(getAdminReadSet().size, 0);
  });

  test('filterAndSortRequests supports divided sorting and Start Date: Soonest override', () => {
    const sampleRows = [
      {
        id: 1,
        type: 'resource',
        createdAt: '2026-01-01T08:00:00Z',
        startOfUse: '2026-01-10T09:00:00Z',
        resourceItems: [{ title: 'Zebra Thesis' }],
      },
      {
        id: 2,
        type: 'resource',
        createdAt: '2026-01-03T08:00:00Z',
        startOfUse: '2026-01-05T09:00:00Z',
        resourceItems: [{ title: 'Alpha Thesis' }],
      },
      {
        id: 3,
        type: 'resource',
        createdAt: '2026-01-02T08:00:00Z',
        startOfUse: '2026-01-04T09:00:00Z',
        resourceItems: [{ title: 'Middle Thesis' }],
      },
    ];

    const byNewest = filterAndSortRequests(sampleRows, 'resource', getDefaultRequestFilters('resource'));
    assert.deepEqual(byNewest.map((r) => r.id), [2, 3, 1]);

    const byTitleAsc = filterAndSortRequests(sampleRows, 'resource', {
      ...getDefaultRequestFilters('resource'),
      alphaSort: 'A to Z',
      activeSortType: 'alpha',
    });
    assert.deepEqual(byTitleAsc.map((r) => r.id), [2, 3, 1]);

    const bySoonest = filterAndSortRequests(sampleRows, 'resource', {
      ...getDefaultRequestFilters('resource'),
      startDateSort: 'Soonest',
      activeSortType: 'startDate',
    });
    assert.deepEqual(bySoonest.map((r) => r.id), [3, 2, 1]);

    const controls = buildRequestFilterControls({
      requestType: 'equipment',
      rows: [],
      filters: getDefaultRequestFilters('equipment'),
      onPatchFilters: () => {},
    });
    assert.deepEqual(controls.dividedSort.secondary.options, ['Requestor: A to Z', 'Requestor: Z to A']);
    assert.equal(controls.afterSortFilters.length, 1);
  });

  test('Rejected status and rejection reason options are properly configured', () => {
    assert.ok(allowedRequestStatuses('Pending').includes('Rejected'));
    assert.equal(REJECTION_REASON_OPTIONS[REJECTION_REASON_OPTIONS.length - 1], 'Others');
    assert.ok(REJECTION_REASON_OPTIONS.length >= 6);
  });

  test('return-pending timing trusts late metadata and otherwise compares zoned schedule timestamps', () => {
    assert.equal(isReturnPendingStatus('return_pending'), true);
    assert.equal(isReturnPendingStatus('Return Pending'), true);
    assert.equal(isReturnPendingStatus('Borrowed'), false);

    assert.deepEqual(
      getReturnGracePeriodStatus({
        returnRequestedAt: '2026-12-09T12:00:00Z',
        scheduledReturnAt: '2026-12-09T10:00:00Z',
        isLate: false,
        lateMinutes: 0,
      }),
      { status: 'within-grace', lateMinutes: 0 },
    );
    assert.deepEqual(
      getReturnGracePeriodStatus({
        returnRequestedAt: '2026-12-09T10:31:00Z',
        scheduledReturnAt: '2026-12-09T10:00:00Z',
      }),
      { status: 'late', lateMinutes: 1 },
    );
    assert.deepEqual(
      getReturnGracePeriodStatus({
        returnRequestedAt: '2026-12-09T10:31:00Z',
        scheduledReturnAt: '2026-12-09T10:00:00Z',
        isLate: true,
        lateMinutes: 4,
      }),
      { status: 'late', lateMinutes: 4 },
    );
    assert.deepEqual(
      getReturnGracePeriodStatus({
        returnRequestedAt: '2026-12-09 10:31:00',
        scheduledReturnAt: '2026-12-09 10:00:00',
      }),
      { status: 'unknown', lateMinutes: null },
    );
  });

  test('only requests whose active progress is pending are eligible for rejection', () => {
    assert.equal(isPendingRequestStatus({ progress: 'Pending' }), true);
    assert.equal(isPendingRequestStatus({ progress: 'pending', status: 'Rejected' }), true);
    assert.equal(isPendingRequestStatus({ progress: 'return_pending', status: 'Pending' }), false);
    assert.equal(isPendingRequestStatus({ status: 'Pending' }), true);

    for (const status of ['Approved', 'Ready-To-Claim', 'Borrowed', 'Return Pending', 'Returned', 'Rejected']) {
      assert.equal(isPendingRequestStatus(status), false, `${status} must not be rejectable`);
    }
  });
});
