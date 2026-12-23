import { apiRequest } from '@/app/store/apis/apiClient';
import {
  PaginationParams,
  SubmissionPageResponse,
  SubmissionReviewPayload,
  SubmissionReviewResponse,
} from '@/app/types';

export const getSubmissions = async (params: PaginationParams) => {
  const response = await apiRequest<SubmissionPageResponse>({
    url: '/submissions',
    method: 'GET',
    params: {
      page: params.page || 1,
      limit: params.limit || 10,
    },
  });
  return response;
};

export const reviewSubmission = async (id: string, payload: SubmissionReviewPayload) => {
  const response = await apiRequest<SubmissionReviewResponse>({
    url: `/submissions/${id}/review`,
    method: 'POST',
    data: payload,
  });
  return response;
};
