import { apiRequest } from '@/app/store/apis/apiClient';
import { ApiResponse, ManagedUser, PaginationParams, UserAction, UserDetails, UserPageResponse, UserStatus } from '@/app/types';

export const getUsers = async (params: PaginationParams & { status?: UserStatus }) => {
  return apiRequest<UserPageResponse>({
    url: '/users',
    method: 'GET',
    params: {
      page: params.page || 1,
      limit: params.limit || 10,
      query: params.query || undefined,
      status: params.status,
    },
  });
};

export const getUser = async (id: string) => {
  const response = await apiRequest<ApiResponse<UserDetails>>({
    url: `/users/${id}`,
    method: 'GET',
  });
  return response.data as UserDetails;
};

export const updateUser = async (id: string, action: UserAction) => {
  return apiRequest<ApiResponse<ManagedUser>>({
    url: `/users/${id}`,
    method: 'PATCH',
    data: { action },
  });
};
