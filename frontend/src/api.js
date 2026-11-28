import axios from 'axios';

export const TOKEN_KEY = 'employee-manager-token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (error.response?.status === 401 && token &&
        error.config?.headers?.Authorization === `Bearer ${token}`) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('session-expired'));
    }
    return Promise.reject(error);
  },
);

export function errorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Please try again.';
  if (error.response.status === 401) return 'Your session has expired. Please sign in again.';
  if (error.response.status === 429) return 'Too many requests. Please wait before trying again.';
  const { message, errors } = error.response.data || {};
  if (Array.isArray(errors) && errors.length) return errors.map((item) => item.msg).join(' ');
  return message || 'Something went wrong. Please try again.';
}

export default api;
