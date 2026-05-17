const protocol = import.meta.env.VITE_API_PROTOCOL || 'https://';
const server = import.meta.env.VITE_SERVER || 'localhost:8080';
const enableDebug = import.meta.env.VITE_ENABLE_DEBUG === 'true';

export const apiUrls = {
  auth: `${protocol}${server}/auth`,
  user: `${protocol}${server}/users`,
  memorial: `${protocol}${server}/memorials`,
  memorialTracing: `${protocol}${server}/memorial-tracing`,
  memorialApplication: `${protocol}${server}/applications`,
  anime: `${protocol}${server}/animes`,
  chatbot: `${protocol}${server}/chatbots`,
  community: `${protocol}${server}/communities`,
  judgement: `${protocol}${server}/communities/judgments`,
  feeds: `${protocol}${server}/feeds`,
  notifications: `${protocol}${server}/notifications`,
};

export const apiConfig = {
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000', 10),
  withCredentials: true,
  debug: enableDebug,
};
