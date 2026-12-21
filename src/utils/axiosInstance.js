import axios from 'axios';
import { clearUserSession } from './auth';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Otomatis tempelkan token JWT dari login
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Otomatis bersihkan sesi & arahkan ke Login jika token invalid/expired (401)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isLoginRequest = requestUrl.includes('/login');
    const isOnLoginPage = window.location.pathname === '/login';

    if (status === 401 && !isLoginRequest) {
      clearUserSession();
      if (!isOnLoginPage) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;