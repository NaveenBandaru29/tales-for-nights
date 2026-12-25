import { useMutation, useQueryClient } from '@tanstack/react-query';
import { saveLike, type LikeChange } from '@/app/actions/reactions';
import { useNotify } from '@/app/context/ConfirmProvider';
import { changeCachedPiece, type PieceChange } from '@/app/utils/cachedPieces';

const MUTATION_KEY = ['like'];

/** The piece as it looks right after a tap, before the server has answered. */
const tapped = (liked: boolean): PieceChange => (piece) => {
  const likeCount = piece.likeCount ?? 0;
  if (Boolean(piece.liked) === liked) return { liked, likeCount };
  return { liked, likeCount: Math.max(0, likeCount + (liked ? 1 : -1)) };
};

export const useLikeMutation = () => {
  const queryClient = useQueryClient();
  const notify = useNotify();

  /** Whether a later tap on the same piece still waits for its answer. */
  const isTappedAgain = ({ kind, id }: LikeChange) =>
    queryClient.isMutating({
      mutationKey: MUTATION_KEY,
      predicate: ({ state }) => {
        const other = state.variables as LikeChange | undefined;
        return other?.kind === kind && other.id === id;
      },
    }) > 1;

  return useMutation({
    mutationKey: MUTATION_KEY,
    // One at a time, in the order of the taps. A guest's first like also sets the
    // cookie that the next one needs.
    scope: { id: 'like' },
    mutationFn: saveLike,
    onMutate: ({ kind, id, liked }) => changeCachedPiece(queryClient, kind, id, tapped(liked)),
    onSuccess: (saved, change) => {
      if (!isTappedAgain(change)) changeCachedPiece(queryClient, change.kind, change.id, () => saved);
    },
    onError: (error, change) => {
      if (!isTappedAgain(change)) changeCachedPiece(queryClient, change.kind, change.id, tapped(!change.liked));
      notify(error.message, 'error');
    },
  });
};
