import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'jobportal_access_token';
export const USER_STORAGE_KEY = 'jobportal_auth_user';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    if (status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }
    const normalized = await normalizeApiErrorAsync(error);
    return Promise.reject(normalized);
  }
);

const DEFAULT_STATUS_MESSAGES = {
  400: 'Invalid request data. Please check your inputs.',
  401: 'Authentication failed or your session expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  409: 'This record already exists.',
  413: 'Uploaded file exceeds the maximum allowed size (5 MB).',
  500: 'An unexpected server error occurred. Please try again later.',
};

async function extractResponseData(error) {
  const rawData = error.response?.data;
  if (rawData instanceof Blob) {
    try {
      const text =
        typeof rawData.text === 'function'
          ? await rawData.text()
          : await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ''));
              reader.onerror = reject;
              reader.readAsText(rawData);
            });
      return JSON.parse(text);
    } catch {
      return {};
    }
  }
  return rawData || {};
}

export async function normalizeApiErrorAsync(error) {
  if (!error.response) {
    return {
      status: 0,
      message: 'Unable to reach the backend server. Please verify the API server is running.',
      validationErrors: {},
      raw: error,
    };
  }
  const status = error.response.status;
  const data = await extractResponseData(error);
  return {
    status,
    message: data.message || DEFAULT_STATUS_MESSAGES[status] || error.message || 'An unexpected error occurred.',
    validationErrors: data.validationErrors || {},
    raw: error,
  };
}

export default api;
