import { apiRequest } from '@/app/store/apis/apiClient';
import type { PieceKind, Reactions } from '@/app/types';

export interface LikeChange {
  kind: PieceKind;
  id: string;
  liked: boolean;
}

export const saveLike = async (change: LikeChange) => {
  const response = await apiRequest<{ success: boolean; data: Pick<Reactions, 'liked' | 'likeCount'> }>({
    url: '/reactions/like',
    method: 'PUT',
    data: change,
  });
  return response.data;
};
