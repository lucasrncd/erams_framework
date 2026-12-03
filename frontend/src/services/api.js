/**
 * Centralized API Communication Service
 *
 * Utilizes Vite's development proxy to forward all `/api` calls
 * directly to the Express backend (http://localhost:5000), eliminating CORS issues
 * in local development while maintaining clean relative paths.
 */

const BASE_URL = '/api';

/**
 * Custom error class for API failures containing HTTP status and server error payload
 */
export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Standard request helper with error handling and latency measurement.
 *
 * @param {string} endpoint - Relative endpoint path (e.g., '/health')
 * @param {RequestInit} [options] - Standard Fetch API options
 * @returns {Promise<{ data: any, status: number, latencyMs: number }>}
 */
async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const startTime = performance.now();

  const defaultHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkError) {
    const elapsed = Math.round(performance.now() - startTime);
    throw new ApiError(
      `Network connection failed: ${networkError.message || 'Cannot reach Express backend at http://localhost:5000'}`,
      0,
      { error: networkError.message, latencyMs: elapsed }
    );
  }

  const latencyMs = Math.round(performance.now() - startTime);
  let responseData;

  try {
    const text = await response.text();
    responseData = text ? JSON.parse(text) : null;
  } catch (parseError) {
    responseData = { raw: parseError.message };
  }

  if (!response.ok) {
    const errorMessage =
      responseData?.error ||
      responseData?.message ||
      `HTTP Error ${response.status}: ${response.statusText}`;

    throw new ApiError(errorMessage, response.status, responseData);
  }

  return {
    data: responseData,
    status: response.status,
    latencyMs,
  };
}

export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.';
let refreshPending = null;
let sessionVersion = 0;
let expiryAnnounced = false;
const getAccessToken = () => localStorage.getItem('erams_access_token') || localStorage.getItem('sb_token');
const expiredError = () => new ApiError(SESSION_EXPIRED_MESSAGE, 401);
const sameSession = (version, identity) => version === sessionVersion
  && localStorage.getItem('erams_session_id') === identity && Boolean(getAccessToken());

function storeTokens(session) {
  localStorage.setItem('erams_access_token', session.access_token);
  localStorage.setItem('sb_token', session.access_token);
  if (session.refresh_token) localStorage.setItem('erams_refresh_token', session.refresh_token);
  else localStorage.removeItem('erams_refresh_token');
}

export function saveSession(session, user) {
  sessionVersion++;
  refreshPending = null;
  expiryAnnounced = false;
  const normalizedRole = String(user?.user_role ?? user?.role ?? '').trim().toLowerCase();
  const normalizedUser = user
    ? { ...user, ...(normalizedRole ? { role: normalizedRole } : {}) }
    : null;
  localStorage.setItem('erams_session_id', crypto.randomUUID());
  storeTokens(session);
  localStorage.setItem('erams_user', JSON.stringify(normalizedUser));
  if (normalizedUser) localStorage.setItem('user_profile', JSON.stringify(normalizedUser));
}

export function clearSession() {
  sessionVersion++;
  refreshPending = null;
  for (const key of [
    'erams_access_token',
    'erams_refresh_token',
    'erams_user',
    'erams_session_id',
    'user_profile',
    'sb_token',
  ]) localStorage.removeItem(key);
}

function expireSession() {
  clearSession();
  if (!expiryAnnounced) {
    expiryAnnounced = true;
    window.dispatchEvent(new Event('erams:session-expired'));
  }
  return expiredError();
}

async function renewSession(version, identity) {
  if (refreshPending) return refreshPending;
  const refreshToken = localStorage.getItem('erams_refresh_token');
  if (!refreshToken) throw expireSession();
  const pending = (async () => {
    try {
      const response = await request('/auth/refresh', {
        method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }),
      });
      // A completed refresh must never undo logout or overwrite a newer login.
      if (!sameSession(version, identity)) throw expiredError();
      if (localStorage.getItem('erams_refresh_token') !== refreshToken) throw expiredError();
      if (!response.data?.session?.access_token || !response.data?.session?.refresh_token) {
        throw new ApiError('Session renewal failed. Please try again.', 503);
      }
      storeTokens(response.data.session);
      return response.data.session.access_token;
    } catch (error) {
      if (sameSession(version, identity) && localStorage.getItem('erams_refresh_token') === refreshToken && [400, 401, 403].includes(error.status)) throw expireSession();
      throw error;
    }
  })();
  refreshPending = pending;
  try { return await pending; }
  finally { if (refreshPending === pending) refreshPending = null; }
}

const authorizedRequest = async (endpoint, options = {}) => {
  const version = sessionVersion;
  const identity = localStorage.getItem('erams_session_id');
  const token = getAccessToken();
  if (!token) throw expireSession();
  const send = (accessToken) => request(endpoint, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${accessToken}` },
  });
  try { return await send(token); }
  catch (error) {
    if (error.status !== 401) throw error;
    if (!sameSession(version, identity)) throw expiredError();
    // Another request may already have renewed the token while this one was in flight.
    const renewed = getAccessToken() !== token ? getAccessToken() : await renewSession(version, identity);
    if (!sameSession(version, identity)) throw expiredError();
    try { return await send(renewed); }
    catch (retryError) {
      if (retryError.status === 401 && sameSession(version, identity)) throw expireSession();
      throw retryError;
    }
  }
};

/**
 * Ping backend health endpoint (GET /api/health)
 *
 * @returns {Promise<{ data: { status: string, timestamp: string, server: string }, status: number, latencyMs: number }>}
 */
export async function checkBackendHealth() {
  return await request('/health', {
    method: 'GET',
  });
}

/**
 * Send an echo message payload to Express backend (POST /api/test-echo)
 *
 * @param {string} message - User-provided message string
 * @param {string} [sender='React Frontend'] - Sender identifier
 * @returns {Promise<{ data: { success: boolean, received: { message: string, sender: string, timestamp: string } }, status: number, latencyMs: number }>}
 */
export async function sendEchoMessage(message, sender = 'React Frontend') {
  return await request('/test-echo', {
    method: 'POST',
    body: JSON.stringify({ message, sender }),
  });
}

export async function fetchAdminRequests(type, { status = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'All Request') params.set('status', status);
  if (search) params.set('search', search);
  return authorizedRequest(`/admin/requests/${type}?${params.toString()}`);
}

export async function fetchAdminRequestCounts(type) {
  return authorizedRequest(`/admin/requests/counts?type=${encodeURIComponent(type)}`);
}

export async function updateAdminRequestProgress(
  id,
  progress,
  remarks = '',
  expectedStatus,
  returnConfirmed = false,
  rejectionReason = ''
) {
  return authorizedRequest(`/admin/requests/${id}/progress`, {
    method: 'PATCH',
    body: JSON.stringify({
      progress,
      remarks,
      returnConfirmed,
      ...(expectedStatus ? { expectedStatus } : {}),
      ...(rejectionReason ? { rejection_reason: rejectionReason } : {}),
    }),
  });
}

export async function archiveAdminRequest(id) {
  return authorizedRequest(`/admin/requests/${id}/archive`, { method: 'PATCH' });
}

export async function restoreAdminRequest(id) {
  return authorizedRequest(`/admin/requests/${id}/restore`, { method: 'PATCH' });
}

export async function fetchArchivedRequests(type, search = '') {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  return authorizedRequest(`/admin/archived/${type}${query}`);
}

export async function fetchWaitlist(search = '') {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  return authorizedRequest(`/admin/waitlist${query}`);
}

export async function approveWaitlist(id) {
  return authorizedRequest(`/admin/waitlist/${id}/approve`, { method: 'PATCH' });
}

export async function rejectWaitlist(id, reason) {
  return authorizedRequest(`/admin/waitlist/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
}

export async function fetchDashboardStats(type, range) {
  return authorizedRequest(`/admin/dashboard/stats?type=${type}&range=${range}`);
}

export async function fetchEquipmentUsage(type = 'equipment', range = 'all') {
  const params = new URLSearchParams({ type, range });
  return authorizedRequest(`/admin/dashboard/equipment-usage?${params}`);
}

export async function fetchRequestors(limit = 10, type = 'all', range = 'all') {
  const params = new URLSearchParams({ limit: String(limit), type, range });
  return authorizedRequest(`/admin/dashboard/requestors?${params}`);
}

export async function fetchCatalogResources(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && !String(value).toLowerCase().startsWith('all')) params.set(key, value);
  });
  return authorizedRequest(`/admin/catalog/resources?${params.toString()}`);
}

export async function fetchCatalogEquipment(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== 'All') params.set(key, value);
  });
  return authorizedRequest(`/admin/catalog/equipment?${params.toString()}`);
}

const resourcePayload = ({title,authors,year,course,category,abstract,isAvailable}) => ({title,authors,year,course,category,abstract,...(isAvailable !== undefined ? {isAvailable}: {})});
const equipmentPayload = ({name,category,description,models}) => ({name,category,description,models:models.map(({id,modelCode,name,specification,quantity})=>({id,modelCode,name,specification,quantity}))});

export async function createCatalogResource(payload) {
  return authorizedRequest('/admin/catalog/resources', {
    method: 'POST',
    body: JSON.stringify(resourcePayload(payload)),
  });
}

export async function updateCatalogResource(id, payload) {
  return authorizedRequest(`/admin/catalog/resources/${id}`, {
    method: 'PUT',
    body: JSON.stringify(resourcePayload(payload)),
  });
}

export async function deleteCatalogResource(id) {
  return authorizedRequest(`/admin/catalog/resources/${id}`, { method: 'DELETE' });
}

export async function createCatalogEquipment(payload) {
  return authorizedRequest('/admin/catalog/equipment', {
    method: 'POST',
    body: JSON.stringify(equipmentPayload(payload)),
  });
}

export async function updateCatalogEquipment(oldName, payload) {
  return authorizedRequest(`/admin/catalog/equipment?oldName=${encodeURIComponent(oldName)}`, {
    method: 'PUT',
    body: JSON.stringify(equipmentPayload(payload)),
  });
}

export async function deleteCatalogEquipment(name) {
  return authorizedRequest(`/admin/catalog/equipment?name=${encodeURIComponent(name)}`, {
    method: 'DELETE',
  });
}

export async function deleteCatalogEquipmentModel(id) {
  return authorizedRequest(`/admin/catalog/equipment/${id}`, { method: 'DELETE' });
}

export async function updateEquipmentAvailability(id, available) {
  return authorizedRequest(`/admin/catalog/equipment/${id}/availability`, {
    method: 'PATCH',
    body: JSON.stringify({ available }),
  });
}

export async function updateResourceAvailability(id, isAvailable) {
  return authorizedRequest(`/admin/catalog/resources/${id}/availability`, {
    method: 'PATCH',
    body: JSON.stringify({ isAvailable }),
  });
}

export default {
  checkBackendHealth,
  sendEchoMessage,
  fetchAdminRequests,
  fetchAdminRequestCounts,
  updateAdminRequestProgress,
  archiveAdminRequest,
  restoreAdminRequest,
  fetchArchivedRequests,
  approveWaitlist,
  rejectWaitlist,
  fetchWaitlist,
  fetchDashboardStats,
  fetchEquipmentUsage,
  fetchRequestors,
  fetchCatalogResources,
  fetchCatalogEquipment,
  createCatalogResource,
  updateCatalogResource,
  deleteCatalogResource,
  createCatalogEquipment,
  updateCatalogEquipment,
  deleteCatalogEquipment,
};
