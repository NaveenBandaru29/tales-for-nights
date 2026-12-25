import { useInfiniteQuery } from '@tanstack/react-query';
import { getComments, getReplies, type CommentPage } from '@/app/actions/comments';
import type { PieceComment, PieceKind } from '@/app/types';

export const commentsKey = (kind: PieceKind, pieceId: string) => ['comments', kind, pieceId];
export const mainCommentsKey = (kind: PieceKind, pieceId: string) => [...commentsKey(kind, pieceId), 'main'];
export const repliesKey = (kind: PieceKind, pieceId: string, commentId: string) => [
  ...commentsKey(kind, pieceId),
  'replies',
  commentId,
];

const nextPage = (page: CommentPage) => page.next;

/** Main comments of a piece, newest first. */
export const useCommentsQuery = (kind: PieceKind, pieceId: string) =>
  useInfiniteQuery({
    queryKey: mainCommentsKey(kind, pieceId),
    queryFn: ({ pageParam }) => getComments(kind, pieceId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: nextPage,
    // Other people write here, so ask again each time the comments open.
    staleTime: 0,
  });

/** Replies under one main comment, oldest first. */
export const useRepliesQuery = (kind: PieceKind, pieceId: string, commentId: string, enabled: boolean) =>
  useInfiniteQuery({
    queryKey: repliesKey(kind, pieceId, commentId),
    queryFn: ({ pageParam }) => getReplies(commentId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: nextPage,
    staleTime: 0,
    enabled,
  });

/**
 * The loaded comments, each once, with the pinned one first. Your own new reply can be
 * added before its page is loaded, and then comes again with that page. So does a pinned
 * comment. Ids grow with time.
 */
export function loadedComments(pages: CommentPage[] | undefined, order: 'newest' | 'oldest'): PieceComment[] {
  const byId = new Map(pages?.flatMap((page) => page.data).map((comment) => [comment._id, comment]));
  const sorted = [...byId.values()].sort((a, b) => (a._id < b._id ? -1 : 1));
  if (order === 'oldest') return sorted;
  return sorted.reverse().sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
}
