const protocol = 'https://';
const server = import.meta.env.VITE_SERVER || 'localhost:8080';

export const apiUrls = {
  auth: `${protocol}${server}/auth`,
  user: `${protocol}${server}/users`,
  memorial: `${protocol}${server}/memorials`,
  memorialTracing: `${protocol}${server}/memorial-tracing`,
  memorialApplication: `${protocol}${server}/applications`,
  anime: `${protocol}${server}/animes`,
  chatbot: `${protocol}${server}/chatbots`,
  community: `${protocol}${server}/communities`,
  feeds: `${protocol}${server}/feeds`,
};
