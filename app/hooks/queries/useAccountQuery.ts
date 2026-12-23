import { useQuery } from '@tanstack/react-query';
import { getAccount } from '@/app/actions/auth';

export const useAccountQuery = (userId: string | undefined) => {
  return useQuery({
    // The id keeps one person's details away from the next one on this browser.
    queryKey: ['account', userId],
    queryFn: getAccount,
    enabled: Boolean(userId),
    // The form starts from these values, so each visit reads them again.
    gcTime: 0,
  });
};
