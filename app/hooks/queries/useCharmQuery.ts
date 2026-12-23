import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { PaginationParams } from '@/app/types/Charm';
import { getAllCharms, getCharmById, getDeletedCharms } from '@/app/actions/charm';

export const useGetCharmsQuery = (
  params: PaginationParams,
  options?: { /** Show the last page until the next one is here. */ keepPrevious?: boolean }
) => {
  return useQuery({
    queryKey: ['charms', params],
    queryFn: () => getAllCharms(params),
    placeholderData: options?.keepPrevious ? keepPreviousData : undefined,
  });
};

export const useGetCharmByIdQuery = (id: string, options?: { skip?: boolean }) => {
  return useQuery({
    queryKey: ['charms', id],
    queryFn: () => getCharmById(id),
    enabled: !!id && !options?.skip,
  });
};

export const useGetDeletedCharmsQuery = (enabled = true) => {
  return useQuery({
    queryKey: ['charms', 'deleted'],
    queryFn: () => getDeletedCharms(),
    enabled,
  });
};
