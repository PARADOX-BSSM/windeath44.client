const protocol = import.meta.env.VITE_API_PROTOCOL || 'https://';
const server = import.meta.env.VITE_SERVER || 'localhost:8080';
const enableDebug = import.meta.env.VITE_ENABLE_DEBUG === 'true';

/**
 * local  — 서버 없이 브라우저 안의 로컬 백엔드(services/mock)가 응답한다. (기본값)
 * remote — VITE_SERVER의 실제 백엔드로 요청한다.
 */
export type ApiMode = 'local' | 'remote';

export const apiMode: ApiMode = import.meta.env.VITE_API_MODE === 'remote' ? 'remote' : 'local';
export const isLocalMode = apiMode === 'local';

export const apiBaseUrl = isLocalMode ? 'http://windeath44.local' : `${protocol}${server}`;

export const apiUrls = {
  auth: `${apiBaseUrl}/auth`,
  user: `${apiBaseUrl}/users`,
  memorial: `${apiBaseUrl}/memorials`,
  memorialTracing: `${apiBaseUrl}/memorial-tracing`,
  memorialApplication: `${apiBaseUrl}/applications`,
  anime: `${apiBaseUrl}/animes`,
  chatbot: `${apiBaseUrl}/chatbots`,
  community: `${apiBaseUrl}/communities`,
  judgement: `${apiBaseUrl}/communities/judgments`,
  feeds: `${apiBaseUrl}/feeds`,
  notifications: `${apiBaseUrl}/notifications`,
};

export const apiConfig = {
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000', 10),
  withCredentials: true,
  debug: enableDebug,
};
