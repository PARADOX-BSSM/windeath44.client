import api from '../client';

export interface UserData {
  userId: string;
  name: string;
  profile: string;
  role?: 'USER' | 'ADMIN';
}

export const fetchUser = async (): Promise<UserData> => {
  const response = await api.get('/users/profile');
  return response.data.data;
};

export const fetchUsersByIds = async (userIds: string[]): Promise<UserData[]> => {
  if (userIds.length === 0) return [];
  const response = await api.get('/users', {
    params: { userIds },
    paramsSerializer: (params) => {
      const searchParams = new URLSearchParams();
      params.userIds.forEach((id: string) => searchParams.append('userIds', id));
      return searchParams.toString();
    },
  });
  return response.data.data;
};

export interface DeleteAccountResponse {
  message: string;
  data: null;
}

export const deleteAccount = async (userId: string): Promise<DeleteAccountResponse> => {
  const response = await api.delete('/users', {
    headers: { 'user-id': userId },
  });
  return response.data;
};