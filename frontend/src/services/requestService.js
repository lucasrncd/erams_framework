/**
 * Request Service
 * Handles API calls for submitting requests and querying user request status.
 */

const BASE_URL = '/api';

/**
 * Submits a validated request to the backend.
 * Uses Vite dev proxy (/api/requests) with automatic fallback to http://localhost:5000/api/requests.
 *
 * @param {Object} payload
 * @returns {Promise<{ success: boolean, reqform_id: number|string }>}
 */
export async function submitRequest(payload) {
  let response;
  try {
    response = await fetch(`${BASE_URL}/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    // Fallback directly to localhost:5000 if dev proxy fails
    response = await fetch('http://localhost:5000/api/requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = data?.error || data?.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export default {
  submitRequest,
};
