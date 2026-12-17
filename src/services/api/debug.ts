import type { AxiosInstance } from 'axios';
import { apiConfig } from './config';

/** VITE_ENABLE_DEBUG=true일 때만 요청 결과를 콘솔에 남긴다. 본문은 남기지 않는다. */
export function attachDebugLogger(instance: AxiosInstance): void {
  if (!apiConfig.debug) return;
  instance.interceptors.response.use(
    (response) => {
      console.log('[API Response]', { url: response.config.url, status: response.status });
      return response;
    },
    (error) => {
      console.error('[API Error]', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
      });
      return Promise.reject(error);
    },
  );
}
