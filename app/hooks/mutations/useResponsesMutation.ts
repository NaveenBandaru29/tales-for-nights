import { useMutation } from '@tanstack/react-query';
import { markResponsesSeen } from '@/app/actions/responses';

/** Marks the shown responses as seen. The list itself keeps its marks for this look. */
export const useMarkResponsesSeenMutation = () => useMutation({ mutationFn: markResponsesSeen });
