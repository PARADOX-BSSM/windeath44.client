import axios from 'axios';
import { apiConfig } from './config';

const protocol = import.meta.env.VITE_API_PROTOCOL || 'https://';
const server = import.meta.env.VITE_SERVER || 'localhost:8080';
const baseURL = `${protocol}${server}`;

const publicApi = axios.create({
  baseURL,
  withCredentials: false,
  timeout: apiConfig.timeout,
});

publicApi.interceptors.response.use(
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
  (error) => {
    if (apiConfig.debug) {
      console.error('[API Error]', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
        response: error.response?.data,
      });
    }
    return Promise.reject(error);
  },
);

export default publicApi;
