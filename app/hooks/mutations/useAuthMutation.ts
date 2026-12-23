import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoginFormData } from '@/app/types';
import { SignupValues } from '@/app/utils/signupRules';
import { changePassword, login, register, updateAccount } from '@/app/actions/auth';

export const useLoginMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginFormData) => login(credentials),
    onSuccess: () => {
      // Typically clear or invalidate relevant queries after login
      queryClient.invalidateQueries();
    },
  });
};

export const useRegisterMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData: SignupValues) => register(userData),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
};

export const useUpdateAccountMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAccount,
    onSuccess: (account) => {
      queryClient.setQueryData(['account', account.id], account);
      // Every list shows the author's name, so all of them may be out of date.
      queryClient.invalidateQueries();
    },
  });
};

export const useChangePasswordMutation = () => useMutation({ mutationFn: changePassword });
