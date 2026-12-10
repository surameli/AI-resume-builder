
/**
 * Axios API client.
 * - Sends HTTP-only cookies with requests.
 * - Refreshes expired access tokens once.
 * - Prevents duplicate refresh requests.
 * - Prevents infinite 401 retry loops.
 */
import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Separate client for refreshing tokens.
const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest || !error.response) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url || '';

    const isAuthRequest =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/refresh') ||
      requestUrl.includes('/auth/logout');

    // Never refresh the session for authentication endpoints.
    if (isAuthRequest) {
      return Promise.reject(error);
    }

    // Only refresh on 401.
    // Never retry the same request more than once.
    if (
      error.response.status !== 401 ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    // A guest checking their session is not an expired session.
    // Let AuthContext handle the 401 and display the landing page.
    const isMeRequest = requestUrl.includes('/auth/me');

    if (isMeRequest) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Reuse the same refresh request for concurrent 401 responses.
      if (!refreshPromise) {
        refreshPromise = refreshClient
          .post('/auth/refresh')
          .finally(() => {
            refreshPromise = null;
          });
      }

      await refreshPromise;

      // Retry the original request using the new cookies.
      return api(originalRequest);
    } catch (refreshError) {
      // Refresh failed. The session is no longer valid.
      // Do not force a global redirect here.
      return Promise.reject(refreshError);
    }
  }
);

export default api;
