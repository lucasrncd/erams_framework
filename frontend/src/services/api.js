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

export default {
  checkBackendHealth,
  sendEchoMessage,
};
