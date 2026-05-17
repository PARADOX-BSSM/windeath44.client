import axios from 'axios';
import { getCookie, deleteCookie, setCookie } from './cookie';
import { apiUrls, apiConfig } from './config';

const protocol = import.meta.env.VITE_API_PROTOCOL || 'https://';
const server = import.meta.env.VITE_SERVER || 'localhost:8080';
const baseURL = `${protocol}${server}`;

const api = axios.create({
  baseURL,
  withCredentials: apiConfig.withCredentials,
  timeout: apiConfig.timeout,
});

api.interceptors.request.use((config) => {
  const token = getCookie('access_token');
  if (token && !config.url?.includes('/login') && !config.url?.includes('/reissue')) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (apiConfig.debug) {
      console.log('[API Response]', {
        url: response.config.url,
        status: response.status,
        data: response.data,
      });
    }
    return response;
  },
  async (error) => {
    if (apiConfig.debug) {
      console.error('[API Error]', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
        response: error.response?.data,
      });
    }

    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      deleteCookie('access_token');
      try {
        const response = await axios.post(`${apiUrls.auth}/reissue`, {}, { 
          withCredentials: apiConfig.withCredentials,
          timeout: apiConfig.timeout,
        });
        const newToken = response.headers['authorization'];
        if (newToken) {
          setCookie('access_token', newToken, 1);
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        if (apiConfig.debug) {
          console.error('[Token Refresh Error]', refreshError);
        }
        deleteCookie('access_token');
      }
    }
    return Promise.reject(error);
  },
);

export default api;
