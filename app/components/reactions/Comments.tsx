'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence } from 'framer-motion';
import { usePathname, useSearchParams } from 'next/navigation';
import Button from '@/app/components/ui/Button';
import LinkButton from '@/app/components/ui/LinkButton';
import LoadError from '@/app/components/ui/LoadError';
import { CommentsSkeleton } from '@/app/components/ui/Loader';
import { loadedComments, useCommentsQuery } from '@/app/hooks/queries/useCommentsQuery';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import { useHydrated } from '@/app/hooks/useHydrated';
import type { PieceKind } from '@/app/types';
import { withReturnPath } from '@/app/utils/returnPath';
import CommentForm from './CommentForm';
import CommentThread from './CommentThread';

/** The id of the comments on the page of a tale, for links that lead to them. */
export const COMMENTS_ID = 'comments';

/** For guests, in place of the form. After login they come back to this page. */
function LoginToComment({ hash }: { hash: string }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const here = `${pathname}${query && `?${query}`}${hash}`;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-dashed border-line p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        New here?{' '}
        <Link href={withReturnPath('/signup', here)} className="text-brass underline underline-offset-4">
          Create an account
        </Link>
      </p>
      <LinkButton href={withReturnPath('/login', here)} variant="primary">Log in to comment</LinkButton>
    </div>
  );
}

interface CommentsProps {
  kind: PieceKind;
  pieceId: string;
  /** The main comment to go to, with its replies open. */
  threadId?: string;
}

/** The form and the comments of one piece: the pinned one, then newest first. */
export default function Comments({ kind, pieceId, threadId }: CommentsProps) {
  const { user, isChecking } = useCurrentUser();
  const hydrated = useHydrated();
  const query = useCommentsQuery(kind, pieceId);
  const comments = loadedComments(query.data?.pages, 'newest');
  const pinnedId = comments.find((comment) => comment.isPinned)?._id;
  // Read out to people who cannot see the new comment appear.
  const [news, setNews] = useState('');
  const [freshId, setFreshId] = useState<string>();

  // A link to the comments opens the page before they are loaded. It is then often too
  // short to scroll down to them, so go there again.
  const isLoaded = query.isSuccess;
  useEffect(() => {
    if (isLoaded && kind === 'tale' && window.location.hash === `#${COMMENTS_ID}`) {
      document.getElementById(COMMENTS_ID)?.scrollIntoView();
    }
  }, [isLoaded, kind]);

  return (
    <div>
      {user ? (
        <CommentForm
          kind={kind}
          pieceId={pieceId}
          onPosted={({ _id }) => {
            setNews('Your comment was posted.');
            setFreshId(_id);
          }}
        />
      ) : !hydrated || isChecking ? (
        // The account is still being checked, so only hold the place.
        <div className="h-28" />
      ) : (
        <Suspense fallback={null}>
          <LoginToComment hash={kind === 'tale' ? `#${COMMENTS_ID}` : ''} />
        </Suspense>
      )}
      <p role="status" className="sr-only">{news}</p>

      <div className="mt-4">
        {query.isPending ? (
          <CommentsSkeleton />
        ) : query.isError && comments.length === 0 ? (
          <LoadError title="Failed to load comments." onRetry={query.refetch} />
        ) : (
          <>
            {comments.length === 0 && (
              <p className="t-reveal py-6 text-center text-sm text-muted">No comments yet. Yours can be the first.</p>
            )}
            <ul className="t-reveal divide-y divide-line">
              {/* The first ones are just there. Later ones make their own room. */}
              <AnimatePresence initial={false}>
                {comments.map((comment) => (
                  <CommentThread
                    key={comment._id}
                    kind={kind}
                    pieceId={pieceId}
                    comment={comment}
                    startOpen={comment._id === threadId}
                    isFresh={comment._id === freshId}
                    pinnedId={pinnedId}
                  />
                ))}
              </AnimatePresence>
            </ul>
          </>
        )}
        {query.isFetchingNextPage && <CommentsSkeleton count={2} />}
        {query.hasNextPage && (
          <div className="mt-2 flex justify-center">
            <Button
              type="button"
              disabled={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              Show more comments
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
