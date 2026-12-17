import axios from 'axios';
import { getCookie, deleteCookie, setCookie } from './cookie';
import { apiBaseUrl, apiUrls, apiConfig } from './config';
import { attachDebugLogger } from './debug';
import { transport } from './transport';

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: apiConfig.withCredentials,
  timeout: apiConfig.timeout,
  ...transport,
});

api.interceptors.request.use((config) => {
  const token = getCookie('access_token');
  if (token && !config.url?.includes('/login') && !config.url?.includes('/reissue')) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

attachDebugLogger(api);

/** 동시에 401을 받은 요청들이 refresh token을 여러 번 소모하지 않도록 재발급은 한 번만 보낸다. */
let reissuing: Promise<string | null> | null = null;

async function requestReissue(): Promise<string | null> {
  try {
    const response = await axios.post(`${apiUrls.auth}/reissue`, {}, {
      withCredentials: apiConfig.withCredentials,
      timeout: apiConfig.timeout,
      ...transport,
    });
    const token: unknown = response.headers['authorization'];
    if (typeof token !== 'string' || !token) return null;
    setCookie('access_token', token, 1);
    return token;
  } catch {
    return null;
  }
}

api.interceptors.response.use(undefined, async (error) => {
  const originalRequest = error.config;
  if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
    return Promise.reject(error);
  }

  originalRequest._retry = true;
  reissuing ??= requestReissue().finally(() => { reissuing = null; });
  const token = await reissuing;
  if (!token) {
    deleteCookie('access_token');
    return Promise.reject(error);
  }
  originalRequest.headers['Authorization'] = `Bearer ${token}`;
  return api(originalRequest);
});

export default api;
