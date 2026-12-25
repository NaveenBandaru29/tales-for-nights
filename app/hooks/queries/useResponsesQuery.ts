import { useInfiniteQuery } from '@tanstack/react-query';
import { getResponses } from '@/app/actions/responses';

export const RESPONSES_KEY = ['responses'];

/** What others wrote to the user, newest first. `all` lists every piece, for the admin. */
export const useResponsesQuery = (all: boolean) =>
  useInfiniteQuery({
    queryKey: [...RESPONSES_KEY, { all }],
    queryFn: ({ pageParam }) => getResponses(all, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.next,
    // Other people write here, so ask again on each visit.
    staleTime: 0,
  });
