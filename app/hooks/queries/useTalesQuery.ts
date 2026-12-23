import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { PaginationParams } from '@/app/types';
import { getAllTales, getTaleById, getDeletedTales } from '@/app/actions/tales';

export const useGetAllTalesQuery = (
  params: PaginationParams,
  options?: { enabled?: boolean; /** Show the last page until the next one is here. */ keepPrevious?: boolean }
) => {
  return useQuery({
    queryKey: ['tales', params],
    queryFn: () => getAllTales(params),
    enabled: options?.enabled ?? true,
    placeholderData: options?.keepPrevious ? keepPreviousData : undefined,
  });
};

export const useGetTaleByIdQuery = (id: string, options?: { skip?: boolean }) => {
  return useQuery({
    queryKey: ['tales', id],
    queryFn: () => getTaleById(id),
    enabled: !!id && !options?.skip,
  });
};

export const useGetDeletedTalesQuery = (enabled = true) => {
  return useQuery({
    queryKey: ['tales', 'deleted'],
    queryFn: () => getDeletedTales(),
    enabled,
  });
};
