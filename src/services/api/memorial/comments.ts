import api from '../client';
import { apiUrls } from '../config';

export interface MemorialCommentData {
  commentId: number;
  memorialId: number;
  userId: string;
  content: string;
  likes: number;
  isLiked: boolean;
  parentId: number | null;
  createdAt: string;
  children: MemorialCommentData[];
}

export const fetchMemorialComments = async ({
  memorialId,
  cursorId,
  size = 10,
}: {
  memorialId: number;
  cursorId?: number;
  size?: number;
}): Promise<{ hasNext: boolean; data: MemorialCommentData[] }> => {
  const response = await api.get(`${apiUrls.memorial}/comment/${memorialId}`, {
    params: { ...(cursorId != null ? { cursorId } : {}), size },
  });
  return response.data.data;
};

export const writeComment = async ({
  memorialId,
  content,
  parentCommentId,
}: {
  memorialId: number;
  content: string;
  parentCommentId?: number;
}) => {
  const response = await api.post(`${apiUrls.memorial}/comment/${memorialId}`, {
    memorialId,
    content,
    parentCommentId,
  });
  return response.data;
};

export const updateComment = async ({ commentId, content }: { commentId: number; content: string }) => {
  const response = await api.patch(`${apiUrls.memorial}/comment/${commentId}`, { content });
  return response.data;
};

export const deleteComment = async (commentId: number) => {
  const response = await api.delete(`${apiUrls.memorial}/comment/${commentId}`);
  return response.data;
};

export const toggleCommentLike = async ({
  commentId,
  isLiked,
}: {
  commentId: number;
  isLiked: boolean;
}) => {
  if (isLiked) {
    const response = await api.delete(`${apiUrls.memorial}/comment/likes/${commentId}`);
    return response.data;
  }
  const response = await api.post(`${apiUrls.memorial}/comment/likes/${commentId}`);
  return response.data;
};
