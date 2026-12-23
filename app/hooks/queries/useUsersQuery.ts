import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { PaginationParams, UserStatus } from '@/app/types';
import { getUser, getUsers } from '@/app/actions/users';

export const useGetUsersQuery = (params: PaginationParams & { status?: UserStatus }) => {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => getUsers(params),
    // Keep the rows on screen while a search or the next page loads.
    placeholderData: keepPreviousData,
  });
};

// 50 is the most the API gives at once.
export const useGetDeactivatedUsersQuery = (enabled: boolean) => {
  const params = { page: 1, limit: 50, status: 'deactivated' } as const;
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => getUsers(params),
    enabled,
  });
};

export const useGetUserQuery = (id: string, enabled: boolean) => {
  return useQuery({
    queryKey: ['users', 'details', id],
    queryFn: () => getUser(id),
    enabled,
  });
};
