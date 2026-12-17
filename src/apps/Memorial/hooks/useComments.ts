import { useEffect, useState } from 'react';
import {
  deleteComment, fetchMemorialComments, toggleCommentLike, updateComment, writeComment, type MemorialCommentData,
} from '../../../services/api/memorial/comments';
import type { UserData } from '../../../services/api/user';
import { useAsync, type AsyncState } from '../../../services/useAsync';
import { loadUserNames } from '../api';
import type { MemorialContext } from './context';
import { useSubmit } from './useSubmit';

const PAGE_SIZE = 10;
export const COMMENT_MAX_LENGTH = 250;

export interface CommentItem extends Omit<MemorialCommentData, 'children'> {
  author?: UserData;
  isMine: boolean;
  children: CommentItem[];
}

export interface CommentsModel {
  state: AsyncState<{ items: CommentItem[]; hasNext: boolean }>;
  canWrite: boolean;
  input: string;
  setInput: (value: string) => void;
  replyTo: CommentItem | null;
  setReplyTo: (comment: CommentItem | null) => void;
  replyInput: string;
  setReplyInput: (value: string) => void;
  editing: { id: number; content: string } | null;
  setEditing: (editing: { id: number; content: string } | null) => void;
  busy: boolean;
  write: () => void;
  reply: () => void;
  saveEdit: () => void;
  remove: (comment: CommentItem) => void;
  toggleLike: (comment: CommentItem) => void;
  loadMore: () => void;
  requireLogin: () => boolean;
}

const collectAuthors = (comments: MemorialCommentData[]): string[] =>
  comments.flatMap((comment) => [comment.userId, ...collectAuthors(comment.children)]);

export function useComments({ nav, session, dialog, requireLogin }: MemorialContext): CommentsModel {
  const { view, memorialId } = nav.location;
  const userId = session.user?.userId;
  const [size, setSize] = useState(PAGE_SIZE);
  const [input, setInput] = useState('');
  const [replyTo, setReplyToState] = useState<CommentItem | null>(null);
  const [replyInput, setReplyInput] = useState('');
  const [editing, setEditing] = useState<{ id: number; content: string } | null>(null);
  const { busy, submit } = useSubmit(dialog);

  const state = useAsync(
    async () => {
      const page = await fetchMemorialComments({ memorialId: memorialId ?? 0, size });
      const users = await loadUserNames(collectAuthors(page.data));
      const toItem = (comment: MemorialCommentData): CommentItem => ({
        ...comment,
        author: users.get(comment.userId),
        isMine: comment.userId === userId,
        children: comment.children.map(toItem),
      });
      return { items: page.data.map(toItem), hasNext: page.hasNext };
    },
    view === 'viewer' && memorialId !== undefined ? `${memorialId}:${userId ?? ''}` : null,
    '추모글을 불러오지 못했습니다.',
    size,
  );
  const { reload } = state;

  useEffect(() => {
    setSize(PAGE_SIZE);
    setReplyToState(null);
    setEditing(null);
  }, [memorialId]);

  const setReplyTo = (comment: CommentItem | null) => {
    if (comment && !requireLogin()) return;
    setReplyToState(comment);
    setReplyInput('');
  };

  const send = async (content: string, parentCommentId?: number) => {
    if (memorialId === undefined || !content.trim() || !requireLogin()) return false;
    const ok = await submit(
      () => writeComment({ memorialId, content: content.trim(), parentCommentId }), '추모글을 남기지 못했습니다.',
    );
    if (ok) reload();
    return ok;
  };

  return {
    state,
    canWrite: session.isLoggedIn,
    input,
    setInput,
    replyTo,
    setReplyTo,
    replyInput,
    setReplyInput,
    editing,
    setEditing,
    busy,
    write: async () => { if (await send(input)) setInput(''); },
    reply: async () => { if (replyTo && await send(replyInput, replyTo.commentId)) setReplyTo(null); },
    saveEdit: async () => {
      if (!editing || !editing.content.trim()) return;
      const ok = await submit(
        () => updateComment({ commentId: editing.id, content: editing.content.trim() }), '추모글을 수정하지 못했습니다.',
      );
      if (ok) { setEditing(null); reload(); }
    },
    remove: async (comment) => {
      const text = comment.children.length > 0 ? '추모글과 답글을 모두 삭제할까요?' : '추모글을 삭제할까요?';
      if (!(await dialog.confirm({ text, confirmLabel: '삭제' }))) return;
      if (await submit(() => deleteComment(comment.commentId), '추모글을 삭제하지 못했습니다.')) reload();
    },
    toggleLike: async (comment) => {
      if (!requireLogin()) return;
      const ok = await submit(
        () => toggleCommentLike({ commentId: comment.commentId, isLiked: comment.isLiked }), '좋아요를 반영하지 못했습니다.',
      );
      if (ok) reload();
    },
    loadMore: () => setSize((n) => n + PAGE_SIZE),
    requireLogin,
  };
}
