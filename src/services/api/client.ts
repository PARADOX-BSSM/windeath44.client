import axios from 'axios';
import { getCookie, deleteCookie, setCookie } from './cookie';
import { apiUrls } from './config';

const api = axios.create({
  baseURL: apiUrls.auth,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getCookie('access_token');
  if (token && !config.url?.includes('/login') && !config.url?.includes('/reissue')) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      deleteCookie('access_token');
      try {
        const response = await axios.post(`${apiUrls.auth}/reissue`, {}, { withCredentials: true });
        const newToken = response.headers['authorization'];
        if (newToken) {
          setCookie('access_token', newToken, 1);
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch {
        deleteCookie('access_token');
      }
    }
    return Promise.reject(error);
  },
);

export default api;