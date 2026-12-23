import { apiRequest } from '@/app/store/apis/apiClient';
import { PaginationParams, PaginatedResponse, Tale, ApiResponse, TaleFormData } from '@/app/types';

export const getAllTales = async (params: PaginationParams) => {
  const response = await apiRequest<PaginatedResponse>({
    url: '/tales',
    method: 'GET',
    params: {
      page: params.page || 1,
      limit: params.limit || 10,
      ...(params.query ? { search: params.query } : {}),
      ...(params.mine ? { mine: 1 } : {})
    },
  });
  return response;
};

/** The tale with its neighbours: `[newer, tale, older]`. */
export type TaleWithNeighbours = [Tale | null, Tale, Tale | null];

export const getTaleById = async (id: string) => {
  const response = await apiRequest<ApiResponse<TaleWithNeighbours>>({
    url: `/tales/${id}`,
    method: 'GET',
  });
  return response.data as TaleWithNeighbours;
};

export const createTale = async (taleData: TaleFormData) => {
  const response = await apiRequest<ApiResponse<Tale>>({
    url: '/tales',
    method: 'POST',
    data: taleData,
  });
  return response.data as Tale;
};

export const updateTale = async (id: string, taleData: Partial<TaleFormData>) => {
  const response = await apiRequest<ApiResponse<Tale>>({
    url: `/tales/${id}`,
    method: 'PUT',
    data: taleData,
  });
  return response.data as Tale;
};

export const deleteTale = async (id: string) => {
  const response = await apiRequest<ApiResponse<{ id: string }>>({
    url: `/tales/${id}`,
    method: 'DELETE',
  });
  return response.data;
};

export const getDeletedTales = async () => {
  const response = await apiRequest<{ success: boolean; data: Tale[] }>({
    url: '/tales/deleted',
    method: 'GET',
  });
  return response.data || [];
};

export const restoreTale = async (id: string) => {
  const response = await apiRequest<ApiResponse<Tale>>({
    url: `/tales/${id}/restore`,
    method: 'PATCH',
  });
  return response.data;
};
