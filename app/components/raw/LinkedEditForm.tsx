'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useGetRawByIdQuery } from '@/app/hooks/queries/useRawQuery';
import { useGetCharmByIdQuery } from '@/app/hooks/queries/useCharmQuery';
import { useUpdateRawMutation } from '@/app/hooks/mutations/useRawMutation';
import { useUpdateCharmMutation } from '@/app/hooks/mutations/useCharmMutation';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import type { RawFormData } from '@/app/types/Raw';
import PieceFormDialog from './PieceFormDialog';

interface LinkedEditFormProps {
  identifier: 'RAW' | 'CHARM';
}

// Opens the piece named in `?edit=<id>`, the link the dashboard uses. It loads
// the piece by ID, because a draft or an old piece is not on the first page of
// the list below.
export default function LinkedEditForm({ identifier }: LinkedEditFormProps) {
  const isRaw = identifier === 'RAW';
  const id = useSearchParams().get('edit') ?? '';
  const pathname = usePathname();
  const router = useRouter();
  const { canManage } = useCurrentUser();

  const rawQuery = useGetRawByIdQuery(id, { skip: !isRaw });
  const charmQuery = useGetCharmByIdQuery(id, { skip: isRaw });
  const { mutateAsync: updateRaw } = useUpdateRawMutation();
  const { mutateAsync: updateCharm } = useUpdateCharmMutation();

  const { data: piece, isError } = isRaw ? rawQuery : charmQuery;

  if (!id) return null;

  if (isError || (piece && !canManage(piece))) {
    return (
      <p role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
        You cannot edit this piece, or it no longer exists.
      </p>
    );
  }

  if (!piece) return null;

  const close = () => router.replace(pathname, { scroll: false });

  const handleSave = (data: RawFormData) =>
    isRaw
      ? updateRaw({ id: piece._id, rawData: data })
      : updateCharm({ id: piece._id, charmData: data });

  return (
    <PieceFormDialog identifier={identifier} open onClose={close} piece={piece} onSave={handleSave} />
  );
}
