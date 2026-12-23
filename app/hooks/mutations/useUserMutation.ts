import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UserAction } from '@/app/types';
import { updateUser } from '@/app/actions/users';

export const useUpdateUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: UserAction }) => updateUser(id, action),
    // Refresh after a refusal too: it means the list on screen is out of date.
    // Do not wait for it: an admin who drops their own role cannot load it again.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};
