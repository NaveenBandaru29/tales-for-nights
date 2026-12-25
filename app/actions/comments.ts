import { apiRequest } from '@/app/store/apis/apiClient';
import type { PieceComment, PieceKind } from '@/app/types';

export interface CommentPage {
  data: PieceComment[];
  /** The id to continue from. Null on the last page. */
  next: string | null;
}

export interface NewComment {
  kind: PieceKind;
  id: string;
  text: string;
  /** The comment or reply that this one answers. */
  replyTo?: string;
}

export const getComments = (kind: PieceKind, id: string, before: string | null) =>
  apiRequest<CommentPage & { commentCount: number }>({
    url: '/comments',
    method: 'GET',
    params: { kind, id, ...(before ? { before } : {}) },
  });

export const getReplies = (commentId: string, after: string | null) =>
  apiRequest<CommentPage>({
    url: `/comments/${commentId}/replies`,
    method: 'GET',
    params: after ? { after } : {},
  });

export const postComment = (comment: NewComment) =>
  apiRequest<{ data: PieceComment; commentCount: number }>({
    url: '/comments',
    method: 'POST',
    data: comment,
  });

export const deleteComment = (commentId: string) =>
  apiRequest<{ commentCount: number }>({ url: `/comments/${commentId}`, method: 'DELETE' });

export const pinComment = ({ commentId, pinned }: { commentId: string; pinned: boolean }) =>
  apiRequest<{ success: true }>({ url: `/comments/${commentId}`, method: 'PATCH', data: { pinned } });
