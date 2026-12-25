'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import TalkBubble from '@/app/components/reactions/TalkBubble';
import Button from '@/app/components/ui/Button';
import LoadError from '@/app/components/ui/LoadError';
import { ResponsesSkeleton } from '@/app/components/ui/Loader';
import LocalDate from '@/app/components/ui/LocalDate';
import Unfold from '@/app/components/ui/Unfold';
import { useMarkResponsesSeenMutation } from '@/app/hooks/mutations/useResponsesMutation';
import { usePieceQuery } from '@/app/hooks/queries/usePieceQuery';
import { useResponsesQuery } from '@/app/hooks/queries/useResponsesQuery';
import type { ReaderResponse } from '@/app/types';
import { rowMotion } from '@/app/utils/motion';

const CommentsDialog = dynamic(() => import('@/app/components/reactions/CommentsDialog'), { ssr: false });

const PANEL_ID = 'reader-responses';

const amount = (count: number, one: string) => `${count.toLocaleString('en')} new ${one}${count === 1 ? '' : 's'}`;

/** "2 new comments and 1 new like", or empty when there is nothing new. */
const newsText = (comments: number, likes: number) =>
  [comments > 0 && amount(comments, 'comment'), likes > 0 && amount(likes, 'like')].filter(Boolean).join(' and ');

function whatHappened({ reason, isReply }: ReaderResponse) {
  if (reason === 'reply') return 'replied to you on';
  return isReply ? 'replied on' : 'commented on';
}

function ResponseRow({ response, onOpen }: { response: ReaderResponse; onOpen: () => void }) {
  return (
    <motion.li {...rowMotion}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className="block w-full border-t border-line px-4 py-4 text-left t-press t-press--wide hover:bg-surface-2/60 focus-visible:-outline-offset-2! sm:px-6"
      >
        <span className="flex items-start justify-between gap-4">
          <span className="min-w-0 break-words text-sm text-muted">
            <span className="font-medium text-ink">{response.name ?? 'A member'}</span> {whatHappened(response)}{' '}
            <span className="text-ink">{response.piece.title}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1 text-xs sm:flex-row-reverse sm:items-center sm:gap-3 tabular-nums text-muted">
            <LocalDate date={response.createdAt} />
            {response.isNew && <span className="chip text-brass">New</span>}
          </span>
        </span>
        {/* Text only: React shows any markup in it as written. */}
        <span className="mt-1.5 line-clamp-3 whitespace-pre-line text-[0.9375rem] leading-relaxed text-ink [overflow-wrap:anywhere]">
          {response.text}
        </span>
      </button>
    </motion.li>
  );
}

interface ResponseDialogProps {
  response: ReaderResponse;
  open: boolean;
  onClose: () => void;
}

/** The comments of the piece a response is on, opened at that response. */
function ResponseDialog({ response, open, onClose }: ResponseDialogProps) {
  const { kind, _id } = response.piece;
  const { piece, isError, refetch } = usePieceQuery(kind, _id);

  return (
    <CommentsDialog
      kind={kind}
      piece={piece}
      open={open}
      onClose={onClose}
      onRetry={isError ? refetch : undefined}
      threadId={response.threadId}
    />
  );
}

interface ReaderResponsesProps {
  /** Comments on every piece, for the admin. */
  all: boolean;
  open: boolean;
  onToggle: () => void;
}

/** What readers wrote to this user. The line stays closed, with the number of new ones. */
export default function ReaderResponses({ all, open, onToggle }: ReaderResponsesProps) {
  const query = useResponsesQuery(all);
  const { mutate: markSeen, isSuccess: isMarked, reset } = useMarkResponsesSeenMutation();
  const [chosen, setChosen] = useState<ReaderResponse | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const responses = query.data?.pages.flatMap((page) => page.data) ?? [];
  const latest = query.data?.pages[0];
  const news = latest && !all ? newsText(latest.newComments, latest.newLikes) : '';

  const summary = all ? 'Comments on every piece' : latest ? news || 'Nothing new' : '';

  const { refetch } = query;
  const unseenUntil = open && news ? latest?.asOf : undefined;
  useEffect(() => {
    if (unseenUntil) markSeen(unseenUntil);
  }, [unseenUntil, markSeen]);

  // The new ones stay marked while the list is open. After that they are old.
  useEffect(() => {
    if (open || !isMarked) return;
    reset();
    void refetch();
  }, [open, isMarked, reset, refetch]);

  return (
    <section className="mb-10 overflow-hidden rounded-xl border border-line bg-surface">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={PANEL_ID}
          onClick={onToggle}
          className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left t-press t-press--wide hover:bg-surface-2/60 focus-visible:-outline-offset-2! sm:px-6"
        >
          <span className={news ? 'text-brass' : 'text-muted'}>
            <TalkBubble key={news} moves={news ? 'up' : null} />
          </span>
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4 gap-y-0.5">
            <span className="font-display text-xl text-ink">Reader responses</span>
            <span key={summary} className={`t-reveal font-sans text-sm tracking-normal ${news ? 'text-brass' : 'text-muted'}`}>
              {summary}
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 text-muted transition-transform ease-smooth-out motion-reduce:transition-none ${open ? 'rotate-180 duration-(--duration-fast)' : 'duration-(--duration-quick)'}`}
          />
        </button>
      </h2>

      <Unfold id={PANEL_ID} open={open}>
        {query.isPending ? (
          <ResponsesSkeleton />
        ) : query.isError && responses.length === 0 ? (
          <div className="border-t border-line p-4">
            <LoadError title="Failed to load the responses." onRetry={refetch} />
          </div>
        ) : responses.length === 0 ? (
          <p className="border-t border-line px-6 py-10 text-center text-sm text-muted">
            {all ? 'No comments yet.' : 'No comments yet. What readers write on your pieces shows here.'}
          </p>
        ) : (
          <ul>
            <AnimatePresence initial={false}>
              {responses.map((response) => (
              <ResponseRow
                key={response._id}
                response={response}
                onOpen={() => {
                  setChosen(response);
                  setDialogOpen(true);
                }}
              />
              ))}
            </AnimatePresence>
          </ul>
        )}
        {query.isFetchingNextPage && <ResponsesSkeleton count={2} />}
        {query.hasNextPage && (
          <div className="flex justify-center border-t border-line p-4">
            <Button type="button" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
              Show more responses
            </Button>
          </div>
        )}
      </Unfold>

      {/* It stays after the first time, so it can fade out when it closes. */}
      {chosen && <ResponseDialog response={chosen} open={dialogOpen} onClose={() => setDialogOpen(false)} />}
    </section>
  );
}
