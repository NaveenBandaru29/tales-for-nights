import { useQuery } from '@tanstack/react-query';
import { PaginationParams } from '@/app/types';
import { getSubmissions } from '@/app/actions/submissions';

export const useGetSubmissionsQuery = (params: PaginationParams, enabled = true) => {
  return useQuery({
    queryKey: ['submissions', params],
    queryFn: () => getSubmissions(params),
    enabled,
  });
};
