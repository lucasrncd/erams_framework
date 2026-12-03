const STORAGE_PREFIX = 'erams_admin_read_';

function getCurrentAdminId() {
  for (const key of ['user_profile', 'erams_user']) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const id = parsed?.id || parsed?.profile?.id || parsed?.user?.id;
      if (id) return String(id);
    } catch {
      // Ignore malformed storage entries.
    }
  }
  return 'default';
}

function getStorageKey() {
  return `${STORAGE_PREFIX}${getCurrentAdminId()}`;
}

export function buildReadRecordKey(scope, id) {
  if (id === null || id === undefined || id === '') return '';
  return `${scope}:${String(id)}`;
}

export function getAdminReadSet() {
  try {
    const raw = localStorage.getItem(getStorageKey());
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveAdminReadSet(readSet) {
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(Array.from(readSet)));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

export function isAdminItemRead(scope, id, readSet = null) {
  const key = buildReadRecordKey(scope, id);
  if (!key) return false;
  const activeSet = readSet instanceof Set ? readSet : getAdminReadSet();
  return activeSet.has(key);
}

export function markAdminItemRead(scope, id) {
  const key = buildReadRecordKey(scope, id);
  const next = getAdminReadSet();
  if (key && !next.has(key)) {
    next.add(key);
    saveAdminReadSet(next);
  }
  return next;
}

export function markAdminItemUnread(scope, id) {
  const key = buildReadRecordKey(scope, id);
  const next = getAdminReadSet();
  if (key && next.has(key)) {
    next.delete(key);
    saveAdminReadSet(next);
  }
  return next;
}
