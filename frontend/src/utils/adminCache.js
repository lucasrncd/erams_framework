/**
 * Centralized TTL-based in-memory cache for the Admin Module.
 *
 * - Persists across React route/tab switches at module scope
 * - Deduplicates concurrent in-flight fetches for the same cache key
 * - Supports stale-while-revalidate checks and targeted invalidation
 * - Broadcasts updates to subscribed listeners (e.g., AdminSidebar badges)
 */

export const ADMIN_CACHE_TTL = 2 * 60 * 1000; // 2 minutes

const cacheStore = new Map();
const inFlightStore = new Map();
const subscribers = new Set();

function notifySubscribers() {
  subscribers.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore subscriber errors so cache notifications never break callers.
    }
  });
}

export function subscribeAdminCache(listener) {
  if (typeof listener !== 'function') return () => {};
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
}

export function getAdminCacheEntry(key, ttl = ADMIN_CACHE_TTL) {
  const entry = cacheStore.get(key);
  if (!entry) return null;
  const age = Date.now() - entry.updatedAt;
  return {
    value: entry.value,
    updatedAt: entry.updatedAt,
    isFresh: age < ttl,
  };
}

export function getAdminCache(key, { allowStale = false, ttl = ADMIN_CACHE_TTL } = {}) {
  const entry = getAdminCacheEntry(key, ttl);
  if (!entry) return undefined;
  if (!entry.isFresh && !allowStale) return undefined;
  return entry.value;
}

export function setAdminCache(key, value) {
  cacheStore.set(key, {
    value,
    updatedAt: Date.now(),
  });
  notifySubscribers();
  return value;
}

export function invalidateAdminCache(targets) {
  const list = Array.isArray(targets) ? targets : [targets];
  let changed = false;

  list.forEach((target) => {
    if (!target) return;
    if (String(target).endsWith('*') || String(target).endsWith(':')) {
      const prefix = String(target).replace(/\*$/, '');
      for (const key of cacheStore.keys()) {
        if (key.startsWith(prefix)) {
          cacheStore.delete(key);
          changed = true;
        }
      }
      for (const key of inFlightStore.keys()) {
        if (key.startsWith(prefix)) {
          inFlightStore.delete(key);
        }
      }
    } else {
      if (cacheStore.delete(target)) changed = true;
      inFlightStore.delete(target);
    }
  });

  if (changed) notifySubscribers();
}

export function clearAdminCache() {
  cacheStore.clear();
  inFlightStore.clear();
  notifySubscribers();
}

export async function fetchWithAdminCache(
  key,
  fetcher,
  { force = false, ttl = ADMIN_CACHE_TTL } = {}
) {
  if (!force) {
    const entry = getAdminCacheEntry(key, ttl);
    if (entry && entry.isFresh) {
      return entry.value;
    }
  }

  if (inFlightStore.has(key)) {
    return inFlightStore.get(key);
  }

  const promise = (async () => {
    const result = await fetcher();
    setAdminCache(key, result);
    return result;
  })();

  inFlightStore.set(key, promise);
  try {
    return await promise;
  } finally {
    if (inFlightStore.get(key) === promise) {
      inFlightStore.delete(key);
    }
  }
}

export function deriveRequestsByType(allRequests = [], requestType = 'resource') {
  const target = String(requestType || 'resource').toLowerCase();
  return (Array.isArray(allRequests) ? allRequests : []).filter(
    (row) => String(row?.type || '').toLowerCase() === target
  );
}

export function deriveRequestStatusCounts(rows = []) {
  const counts = {
    all: rows.length,
    Pending: 0,
    'Ready-To-Claim': 0,
    Borrowed: 0,
    'Return Pending': 0,
    Returned: 0,
    Cancelled: 0,
    Rejected: 0,
  };

  rows.forEach((row) => {
    const label = row?.progress || row?.status;
    if (!label) return;
    counts[label] = (counts[label] || 0) + 1;
  });

  return counts;
}

export function getCachedSidebarCounts() {
  const allRequestsEntry = getAdminCacheEntry('requests:all');
  const waitlistEntry = getAdminCacheEntry('waitlist');
  const sidebarEntry = getAdminCacheEntry('sidebarCounts');

  const resourceCount = allRequestsEntry
    ? deriveRequestsByType(allRequestsEntry.value, 'resource').length
    : sidebarEntry?.value?.resource ?? null;

  const equipmentCount = allRequestsEntry
    ? deriveRequestsByType(allRequestsEntry.value, 'equipment').length
    : sidebarEntry?.value?.equipment ?? null;

  const waitlistCount = waitlistEntry
    ? (Array.isArray(waitlistEntry.value) ? waitlistEntry.value.length : 0)
    : sidebarEntry?.value?.waitlist ?? null;

  return {
    resource: resourceCount,
    equipment: equipmentCount,
    waitlist: waitlistCount,
    isRequestsFresh: Boolean(allRequestsEntry?.isFresh || sidebarEntry?.isFresh),
    isWaitlistFresh: Boolean(waitlistEntry?.isFresh || sidebarEntry?.isFresh),
  };
}

if (typeof window !== 'undefined') {
  window.addEventListener('erams:session-expired', clearAdminCache);
}
