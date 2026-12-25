import type { PieceKind, Reactions } from '@/app/types';
import { useGetCharmByIdQuery } from './useCharmQuery';
import { useGetRawByIdQuery } from './useRawQuery';
import { useGetTaleByIdQuery } from './useTalesQuery';

/** The parts that every kind of piece has. A tale has a title too. */
export interface AnyPiece extends Partial<Reactions> {
  _id: string;
  title?: string;
  content: string;
  author?: string | null;
}

/** One piece of any kind, from the same cache as its page. */
export function usePieceQuery(kind: PieceKind, id: string) {
  const tale = useGetTaleByIdQuery(id, { skip: kind !== 'tale' });
  const raw = useGetRawByIdQuery(id, { skip: kind !== 'raw' });
  const charm = useGetCharmByIdQuery(id, { skip: kind !== 'charm' });

  const query = { tale, raw, charm }[kind];
  const piece: AnyPiece | null | undefined = { tale: tale.data?.[1], raw: raw.data, charm: charm.data }[kind];
  return { piece: piece ?? undefined, isError: query.isError, refetch: query.refetch };
}
