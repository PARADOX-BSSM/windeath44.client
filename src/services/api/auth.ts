import api from './client';
import { deleteCookie, setCookie } from './cookie';
import { apiUrls } from './config';

export const login = async (params: { userId: string; password: string }): Promise<void> => {
  const response = await api.post(`${apiUrls.auth}/login`, params);
  const token: unknown = response.headers['authorization'];
  if (typeof token !== 'string' || !token) throw new Error('로그인 응답에 토큰이 없습니다.');
  setCookie('access_token', token, 1);
};

/** 서버 세션을 먼저 지우고, 실패하더라도 이 브라우저의 토큰은 반드시 지운다. */
export const logout = async (): Promise<void> => {
  try {
    await api.post(`${apiUrls.auth}/logout`);
  } finally {
    deleteCookie('access_token');
  }
};

export const register = async (params: {
  userId: string; email: string; name: string; password: string;
}): Promise<void> => {
  await api.post(`${apiUrls.user}/register`, params);
};

export const sendEmailCode = async (email: string): Promise<void> => {
  await api.post(`${apiUrls.auth}/email`, { email });
};

export const verifyEmailCode = async (email: string, authorizationCode: string): Promise<void> => {
  await api.patch(`${apiUrls.auth}/email/valid`, { email, authorizationCode });
};

export const sendUserId = async (email: string): Promise<void> => {
  await api.post(`${apiUrls.auth}/user-id`, { email });
};

export const sendPasswordCode = async (userId: string, email: string): Promise<void> => {
  await api.post(`${apiUrls.auth}/password`, { userId, email });
};

export const verifyPasswordCode = async (authorizationCode: string): Promise<void> => {
  await api.patch(`${apiUrls.auth}/password/valid`, { authorizationCode });
};

export const resetPassword = async (email: string, password: string): Promise<void> => {
  await api.patch(`${apiUrls.user}/retrieve/password`, { email, password });
};
