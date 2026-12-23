import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { PaginationParams } from '@/app/types/Raw';
import { getAllRaws, getRawById, getDeletedRaws } from '@/app/actions/raw';

export const useGetRawsQuery = (
  params: PaginationParams,
  options?: { enabled?: boolean; /** Show the last page until the next one is here. */ keepPrevious?: boolean }
) => {
  return useQuery({
    queryKey: ['raws', params],
    queryFn: () => getAllRaws(params),
    enabled: options?.enabled ?? true,
    placeholderData: options?.keepPrevious ? keepPreviousData : undefined,
  });
};

export const useGetRawByIdQuery = (id: string, options?: { skip?: boolean }) => {
  return useQuery({
    queryKey: ['raws', id],
    queryFn: () => getRawById(id),
    enabled: !!id && !options?.skip,
  });
};

export const useGetDeletedRawsQuery = (enabled = true) => {
  return useQuery({
    queryKey: ['raws', 'deleted'],
    queryFn: () => getDeletedRaws(),
    enabled,
  });
};
