import { apiRequest } from '@/app/store/apis/apiClient';
import type { ReaderResponse } from '@/app/types';

export interface ResponsePage {
  data: ReaderResponse[];
  /** The id to continue from. Null on the last page. */
  next: string | null;
  /** Since the user last looked, and only about their own pieces and comments. */
  newComments: number;
  newLikes: number;
  /** When the server read the list. */
  asOf: string;
}

export const getResponses = (all: boolean, before: string | null) =>
  apiRequest<ResponsePage>({
    url: '/responses',
    method: 'GET',
    params: { ...(all ? { all: 1 } : {}), ...(before ? { before } : {}) },
  });

export const markResponsesSeen = (until: string) =>
  apiRequest<{ success: boolean }>({ url: '/responses', method: 'POST', data: { until } });
