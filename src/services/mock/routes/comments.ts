import { nextId, readDb, updateDb } from '../db';
import { forbidden, notFound } from '../errors';
import { cursorPage, queryNumber, readOptionalNumber, readText, route } from '../http';
import type { CommentRecord, LocalDb, UserRecord } from '../types';
import { findMemorial } from './memorials';

const MAX_COMMENT = 250;

interface CommentResponse {
  commentId: number;
  userId: string;
  content: string;
  likes: number;
  isLiked: boolean;
  parentId: number | null;
  createdAt: string;
  children: CommentResponse[];
}

function toCommentResponse(db: LocalDb, comment: CommentRecord, viewerId?: string): CommentResponse {
  return {
    commentId: comment.commentId,
    userId: comment.userId,
    content: comment.content,
    likes: comment.likedBy.length,
    isLiked: viewerId !== undefined && comment.likedBy.includes(viewerId),
    parentId: comment.parentId,
    createdAt: comment.createdAt.slice(0, 10),
    children: db.comments
      .filter((c) => c.parentId === comment.commentId)
      .map((child) => toCommentResponse(db, child, viewerId)),
  };
}

function findComment(db: LocalDb, id: number): CommentRecord {
  const comment = db.comments.find((c) => c.commentId === id);
  if (!comment) throw notFound('Memorial Comment Not Found');
  return comment;
}

function findOwnComment(db: LocalDb, id: number, user: UserRecord): CommentRecord {
  const comment = findComment(db, id);
  if (comment.userId !== user.userId) throw forbidden();
  return comment;
}

export const commentRoutes = [
  route('POST', '/memorials/comment/likes/:id', ({ params, requireUser }) => {
    const { userId } = requireUser();
    updateDb((db) => {
      const comment = findComment(db, Number(params.id));
      if (!comment.likedBy.includes(userId)) comment.likedBy.push(userId);
    });
    return { status: 201, message: 'like comment' };
  }),

  route('DELETE', '/memorials/comment/likes/:id', ({ params, requireUser }) => {
    const { userId } = requireUser();
    updateDb((db) => {
      const comment = findComment(db, Number(params.id));
      comment.likedBy = comment.likedBy.filter((id) => id !== userId);
    });
    return { message: 'unlike comment' };
  }),

  route('POST', '/memorials/comment/:id', ({ params, body, requireUser }) => {
    const { userId } = requireUser();
    const content = readText(body, 'content', MAX_COMMENT);
    const parentId = readOptionalNumber(body, 'parentCommentId');
    updateDb((db) => {
      const { memorialId } = findMemorial(db, Number(params.id));
      if (parentId !== null && findComment(db, parentId).memorialId !== memorialId) {
        throw notFound('Memorial Comment Not Found');
      }
      db.comments.push({
        commentId: nextId(db), memorialId, userId, content, parentId, createdAt: new Date().toISOString(), likedBy: [],
      });
    });
    return { status: 201, message: 'write comment' };
  }),

  route('GET', '/memorials/comment/:id', ({ params, query, viewer }) => {
    const viewerId = viewer()?.userId;
    const db = readDb();
    const { memorialId } = findMemorial(db, Number(params.id));
    const roots = db.comments
      .filter((c) => c.memorialId === memorialId && c.parentId === null)
      .sort((a, b) => b.commentId - a.commentId);
    const page = cursorPage(roots, (c) => c.commentId, queryNumber(query, 'cursorId'), queryNumber(query, 'size') ?? 10);
    return {
      message: 'find comments',
      data: { hasNext: page.hasNext, data: page.data.map((c) => toCommentResponse(db, c, viewerId)) },
    };
  }),

  route('PATCH', '/memorials/comment/:id', ({ params, body, requireUser }) => {
    const user = requireUser();
    const content = readText(body, 'content', MAX_COMMENT);
    updateDb((db) => { findOwnComment(db, Number(params.id), user).content = content; });
    return { message: 'rewrite comment' };
  }),

  route('DELETE', '/memorials/comment/:id', ({ params, requireUser }) => {
    const user = requireUser();
    updateDb((db) => {
      const removed = new Set([findOwnComment(db, Number(params.id), user).commentId]);
      // 답글의 답글까지 함께 지운다. 답글은 항상 부모보다 뒤에 추가되므로 한 번만 훑으면 된다.
      for (const comment of db.comments) {
        if (comment.parentId !== null && removed.has(comment.parentId)) removed.add(comment.commentId);
      }
      db.comments = db.comments.filter((c) => !removed.has(c.commentId));
    });
    return { message: 'delete comment' };
  }),
];
