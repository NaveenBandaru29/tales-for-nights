import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SubmissionReviewPayload } from '@/app/types';
import { reviewSubmission } from '@/app/actions/submissions';

export const useReviewSubmissionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SubmissionReviewPayload }) =>
      reviewSubmission(id, payload),
    onSuccess: () => {
      // The queue changes, and an approved piece enters a public list.
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      queryClient.invalidateQueries({ queryKey: ['tales'] });
      queryClient.invalidateQueries({ queryKey: ['raws'] });
      queryClient.invalidateQueries({ queryKey: ['charms'] });
    },
  });
};
