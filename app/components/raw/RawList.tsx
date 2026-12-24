'use client';

import PieceList from '@/app/components/raw/PieceList';
import { useListAddress } from '@/app/hooks/useListAddress';
import {
  useCreateRawMutation,
  useDeleteRawMutation,
  useUpdateRawMutation,
} from '@/app/hooks/mutations/useRawMutation';
import { useGetRawsQuery } from '@/app/hooks/queries/useRawQuery';

export default function RawList() {
  const address = useListAddress();
  const list = useGetRawsQuery(address.params, { keepPrevious: true });
  const { mutateAsync: createRaw } = useCreateRawMutation();
  const { mutateAsync: updateRaw } = useUpdateRawMutation();
  const { mutateAsync: deleteRaw } = useDeleteRawMutation();

  return (
    <PieceList
      identifier="RAW"
      list={list}
      address={address}
      onCreate={createRaw}
      onUpdate={(id, rawData) => updateRaw({ id, rawData })}
      onDelete={deleteRaw}
    />
  );
}
