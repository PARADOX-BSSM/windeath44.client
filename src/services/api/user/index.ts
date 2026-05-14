import axios from 'axios';
import { apiUrls } from '../config';

export interface UserData {
  userId: string;
  name: string;
  profile: string;
}

export const fetchUser = async (): Promise<UserData> => {
  const response = await axios.get(`${apiUrls.user}/profile`);
  return response.data.data;
};

export const fetchUsersByIds = async (userIds: string[]): Promise<UserData[]> => {
  if (userIds.length === 0) return [];
  const response = await axios.get(`${apiUrls.user}`, {
    params: { userIds },
    paramsSerializer: (params) => {
      const searchParams = new URLSearchParams();
      params.userIds.forEach((id: string) => searchParams.append('userIds', id));
      return searchParams.toString();
    },
  });
  return response.data.data;
};