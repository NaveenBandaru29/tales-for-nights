import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { deleteComment, pinComment, postComment, type CommentPage } from '@/app/actions/comments';
import { RESPONSES_KEY } from '@/app/hooks/queries/useResponsesQuery';
import { commentsKey, mainCommentsKey, repliesKey } from '@/app/hooks/queries/useCommentsQuery';
import type { PieceComment, PieceKind } from '@/app/types';
import { changeCachedPiece } from '@/app/utils/cachedPieces';

type Loaded = InfiniteData<CommentPage, string | null>;

const changePage = (loaded: Loaded | undefined, index: number, change: (data: PieceComment[]) => PieceComment[]) =>
  loaded && {
    ...loaded,
    pages: loaded.pages.map((page, place) =>
      place === (index < 0 ? loaded.pages.length + index : index) ? { ...page, data: change(page.data) } : page
    ),
  };

/** Post a comment or a reply. It shows at once where it belongs. */
export const usePostCommentMutation = (kind: PieceKind, pieceId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ text, replyTo }: { text: string; replyTo?: string }) =>
      postComment({ kind, id: pieceId, text, replyTo }),
    onSuccess: ({ data: comment, commentCount }) => {
      const { parentId } = comment;
      const mainKey = mainCommentsKey(kind, pieceId);

      if (parentId) {
        queryClient.setQueryData<Loaded>(repliesKey(kind, pieceId, parentId), (loaded) =>
          changePage(loaded, -1, (data) => [...data, comment])
        );
        queryClient.setQueryData<Loaded>(mainKey, (loaded) =>
          loaded && {
            ...loaded,
            pages: loaded.pages.map((page) => ({
              ...page,
              data: page.data.map((main) =>
                main._id === parentId ? { ...main, replyCount: main.replyCount + 1 } : main
              ),
            })),
          }
        );
      } else {
        queryClient.setQueryData<Loaded>(mainKey, (loaded) => changePage(loaded, 0, (data) => [comment, ...data]));
      }
      changeCachedPiece(queryClient, kind, pieceId, () => ({ commentCount }));
    },
  });
};

export const useDeleteCommentMutation = (kind: PieceKind, pieceId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteComment,
    onSuccess: ({ commentCount }) => changeCachedPiece(queryClient, kind, pieceId, () => ({ commentCount })),
    // Also after a failure: someone else may have deleted it first.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: commentsKey(kind, pieceId) }),
        queryClient.invalidateQueries({ queryKey: RESPONSES_KEY }),
      ]),
  });
};

/** Pin or unpin a main comment. The list then comes again in its new order. */
export const usePinCommentMutation = (kind: PieceKind, pieceId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: pinComment,
    onSettled: () => queryClient.invalidateQueries({ queryKey: mainCommentsKey(kind, pieceId) }),
  });
};
