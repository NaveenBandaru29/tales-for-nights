import type { QueryClient } from '@tanstack/react-query';
import type { PieceKind, Reactions } from '@/app/types';

const queryNames: Record<PieceKind, string> = { tale: 'tales', raw: 'raws', charm: 'charms' };

export type CachedPiece = Partial<Reactions> & { _id?: string };
export type PieceChange = (piece: CachedPiece) => Partial<Reactions>;

/** Change one piece wherever it is loaded: in a page of a list, or opened on its own. */
export function changeCachedPiece(queryClient: QueryClient, kind: PieceKind, id: string, change: PieceChange) {
  const changeIn = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(changeIn);
    if (!value || typeof value !== 'object') return value;
    if ((value as CachedPiece)._id === id) return { ...value, ...change(value as CachedPiece) };
    return 'pagination' in value && 'data' in value ? { ...value, data: changeIn(value.data) } : value;
  };

  queryClient.setQueriesData({ queryKey: [queryNames[kind]] }, changeIn);
}
