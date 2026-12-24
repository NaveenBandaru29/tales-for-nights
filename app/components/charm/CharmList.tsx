'use client';

import PieceList from '@/app/components/raw/PieceList';
import { useListAddress } from '@/app/hooks/useListAddress';
import {
  useCreateCharmMutation,
  useDeleteCharmMutation,
  useUpdateCharmMutation,
} from '@/app/hooks/mutations/useCharmMutation';
import { useGetCharmsQuery } from '@/app/hooks/queries/useCharmQuery';

export default function CharmList() {
  const address = useListAddress();
  const list = useGetCharmsQuery(address.params, { keepPrevious: true });
  const { mutateAsync: createCharm } = useCreateCharmMutation();
  const { mutateAsync: updateCharm } = useUpdateCharmMutation();
  const { mutateAsync: deleteCharm } = useDeleteCharmMutation();

  return (
    <PieceList
      identifier="CHARM"
      list={list}
      address={address}
      onCreate={createCharm}
      onUpdate={(id, charmData) => updateCharm({ id, charmData })}
      onDelete={deleteCharm}
    />
  );
}
