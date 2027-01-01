import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 90000, // 90s to accommodate cloud cold starts
  headers: {
    'Content-Type': 'application/json',
  },
});

let inFlightRequests = 0;
let coldStartTimer = null;

const notifyColdStart = (active) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('server-cold-start', { detail: { active } }));
  }
};

// Request interceptor to attach JWT token & track active calls
axiosClient.interceptors.request.use(
  (config) => {
    inFlightRequests++;
    if (!coldStartTimer) {
      coldStartTimer = setTimeout(() => {
        if (inFlightRequests > 0) {
          notifyColdStart(true);
        }
      }, 2500); // Trigger notification if request takes > 2.5 seconds
    }

    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    inFlightRequests = Math.max(0, inFlightRequests - 1);
    if (inFlightRequests === 0) {
      clearTimeout(coldStartTimer);
      coldStartTimer = null;
      notifyColdStart(false);
    }
    return Promise.reject(error);
  }
);

// Response interceptor for unified response/error handling
axiosClient.interceptors.response.use(
  (response) => {
    inFlightRequests = Math.max(0, inFlightRequests - 1);
    if (inFlightRequests === 0) {
      clearTimeout(coldStartTimer);
      coldStartTimer = null;
      notifyColdStart(false);
    }
    return response.data;
  },
  (error) => {
    inFlightRequests = Math.max(0, inFlightRequests - 1);
    if (inFlightRequests === 0) {
      clearTimeout(coldStartTimer);
      coldStartTimer = null;
      notifyColdStart(false);
    }

    let message =
      error.response?.data?.message ||
      error.response?.data?.error;

    if (error.response?.data?.data && typeof error.response.data.data === 'object') {
      const fieldErrors = Object.values(error.response.data.data).filter(Boolean);
      if (fieldErrors.length > 0) {
        message = fieldErrors.join(' • ');
      }
    }

    if (!message) {
      message = (error.code === 'ECONNABORTED' ? 'Cloud server took too long to wake up. Please try again.' : error.message) ||
        'Something went wrong. Please try again.';
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const path = window.location.pathname;
      const isProtectedRoute =
        (path.startsWith('/customer') && !path.startsWith('/customer/cars')) ||
        path.startsWith('/owner') ||
        path.startsWith('/admin') ||
        path === '/my-bookings';
      if (isProtectedRoute && !path.includes('/login') && !path.includes('/register')) {
        window.location.href = '/login?expired=1';
      }
    }

    const err = new Error(message);
    err.response = error.response;
    err.status = error.response?.status;
    err.originalError = error;
    return Promise.reject(err);

  }
);

export default axiosClient;
