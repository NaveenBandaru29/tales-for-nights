'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Ban, Check, Hash, Inbox, Mail, User, X } from 'lucide-react';
import Drawer from '@mui/material/Drawer';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { RootState } from '@/app/store';
import { useGetSubmissionsQuery } from '@/app/hooks/queries/useSubmissionsQuery';
import { Submission, SubmissionReviewPayload } from '@/app/types';
import { formatDate } from '@/app/utils/helpers';
import { isDateText, toDateText } from '@/app/utils/dateText';
import { plainText } from '@/app/utils/plainText';
import EditorTextReadOnly from '@/app/components/common/CustomEditor/EditorTextReadOnly';
import LoadError from '@/app/components/ui/LoadError';
import Button from '@/app/components/ui/Button';
import { AdminManageSectionSkeleton } from '@/app/components/ui/Loader';
import DateField from '@/app/components/ui/DateField';
import { TextAreaField } from '@/app/components/ui/TextField';
import IconButton from '@/app/components/ui/IconButton';
import { useNotify } from '@/app/context/ConfirmProvider';
import { useReviewSubmissionMutation } from '@/app/hooks/mutations/useSubmissionMutation';
import { PANEL_CLOSE, PANEL_OPEN } from '@/app/utils/motion';

const kindLabels: Record<Submission['kind'], string> = {
  tale: 'Tale',
  raw: 'Raw',
  charm: 'Charm',
};

// Each kind gets its own colour, so it reads the same in light and dark mode.
const kindStyles: Record<Submission['kind'], string> = {
  tale: 'border-brass/45 bg-brass-soft text-brass',
  raw: 'border-info/45 bg-info/10 text-info',
  charm: 'border-success/45 bg-success/10 text-success',
};

function KindBadge({ kind }: { kind: Submission['kind'] }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] ${kindStyles[kind]}`}
    >
      {kindLabels[kind]}
    </span>
  );
}

const HashtagsContainer = ({ tags }: { tags: string[] }) => {
  if (tags.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
      <Hash size={16} className="text-brass" />
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2 py-1 text-xs text-ink/75"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function SubmissionCard({
  submission,
  onRead,
}: {
  submission: Submission;
  onRead: () => void;
}) {
  const preview = submission.description || plainText(submission.content);

  return (
    <li className="border-b border-line last:border-b-0 t-colors hover:bg-surface-2/50">
      <div className="px-5 py-5 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <KindBadge kind={submission.kind} />
            <span className="text-[11px] tracking-[0.14em] text-muted">
              {formatDate(submission.createdAt)}
            </span>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="shrink-0"
            onClick={onRead}
          >
            Read words
          </Button>
        </div>

        {submission.title && (
          <h2 className="mt-3 truncate font-display text-xl text-ink">{submission.title}</h2>
        )}

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{preview}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-muted">
            <User size={13} className="shrink-0" />
            <span className="truncate text-ink">{submission.authorName}</span>
          </span>
          <a
            href={`mailto:${submission.authorEmail}`}
            className="inline-flex min-w-0 items-center gap-1.5 text-muted hover:text-brass"
          >
            <Mail size={13} className="shrink-0" />
            <span className="truncate">{submission.authorEmail}</span>
          </a>
        </div>

        {submission.tags.length > 0 && (
          <HashtagsContainer tags={submission.tags} />
        )}
      </div>
    </li>
  );
}

function ReviewActions({
  submission,
  onDone,
}: {
  submission: Submission;
  onDone: () => void;
}) {
  const { mutateAsync, isPending } = useReviewSubmissionMutation();
  const [mode, setMode] = useState<'idle' | 'approve' | 'reject'>('idle');
  const [publishNow, setPublishNow] = useState(true);
  const [publishAt, setPublishAt] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const notify = useNotify();

  const send = async () => {
    setError(null);

    if (mode === 'approve' && !publishNow && !isDateText(publishAt)) {
      setError('Choose a publish date.');
      return;
    }

    const payload: SubmissionReviewPayload = {
      action: mode === 'reject' ? 'reject' : 'approve',
      reviewNote: note,
    };

    if (mode === 'approve') {
      payload.publishNow = publishNow;
      // The server reads a date-only value as the start of that day (UTC).
      payload.publishAt = publishNow ? null : publishAt;
    }

    try {
      await mutateAsync({ id: submission._id, payload });
      onDone();
      notify(mode === 'reject' ? 'Piece rejected.' : publishNow ? 'Piece published.' : 'Piece saved as a draft.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the review.');
    }
  };

  if (mode === 'idle') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="md" onClick={() => setMode('approve')}>
          <Check size={16} />
          Approve
        </Button>
        <Button type="button" variant="danger-outline" size="md" onClick={() => setMode('reject')}>
          <Ban size={16} />
          Reject
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
          {error}
        </p>
      )}

      {mode === 'approve' ? (
        <fieldset className="space-y-4">
          <legend className="label">Publish</legend>
          <RadioGroup
            value={publishNow ? 'now' : 'draft'}
            onChange={(event) => setPublishNow(event.target.value === 'now')}
            className="grid gap-2 sm:grid-cols-2"

          >
            <FormControlLabel
              value="now"
              control={<Radio sx={{ '&.Mui-checked': { color: 'var(--brass)' } }} size='small' />}
              label="Publish now"
              className={`m-0! rounded-lg border px-3 py-2 text-xs transition-colors ${publishNow ? 'border-brass/60 bg-brass-soft text-brass' : 'border-line text-ink'
                }`}
            />
            <FormControlLabel
              value="draft"
              control={<Radio sx={{ '&.Mui-checked': { color: 'var(--brass)' } }} size='small' />}
              label="Draft on a date"
              className={`m-0! rounded-lg border px-3 py-2 text-xs transition-colors ${!publishNow ? 'border-brass/60 bg-brass-soft text-brass' : 'border-line text-ink'
                }`}
            />
          </RadioGroup>

          {!publishNow && (
            <DateField
              id="publish-date"
              label="Publish date"
              value={publishAt}
              onChange={setPublishAt}
              min={toDateText(new Date())}
            />
          )}

        </fieldset>
      ) : null}

      <TextAreaField
        id="review-note"
        label={mode === 'approve' ? 'Note to the author (optional)' : 'Why is it rejected? (optional)'}
        rows={2}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        className="resize-none"
        placeholder="This note goes in the email to the author."
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() => {
            setMode('idle');
            setError(null);
          }}
        >
          Back
        </Button>
        {mode === 'approve' ? (
          <Button type="button" size="md" disabled={isPending} onClick={send}>
            {isPending ? 'Saving...' : publishNow ? 'Approve and publish' : 'Approve as draft'}
          </Button>
        ) : (
          <Button type="button" variant="danger" size="md" disabled={isPending} onClick={send}>
            {isPending ? 'Saving...' : 'Reject piece'}
          </Button>
        )}
      </div>
    </div>
  );
}

function SubmissionDrawer({
  open,
  submission,
  onClose,
}: {
  open: boolean;
  submission: Submission | null;
  onClose: () => void;
}) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      transitionDuration={{ enter: PANEL_OPEN * 1000, exit: PANEL_CLOSE * 1000 }}
      // The page takes clicks again as soon as the panel starts to close.
      sx={open ? undefined : { pointerEvents: 'none' }}
      slotProps={{
        transition: { easing: 'var(--ease-smooth-out)' },
        paper: {
          role: 'dialog',
          'aria-label': 'Read and review',
          sx: {
            width: { xs: '100%', sm: 620 },
            maxWidth: '100%',
            backgroundColor: 'var(--surface)',
            backgroundImage: 'none',
            borderLeft: '1px solid var(--line)',
          },
        },
      }}
    >
      {submission && (
        <div className="flex h-full flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <KindBadge kind={submission.kind} />
                <span className="text-[11px] tracking-[0.14em] text-muted">
                  {formatDate(submission.createdAt)}
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 truncate text-sm text-ink">
                <User size={13} className="shrink-0 text-muted" />
                {submission.authorName}
              </p>
              <a
                href={`mailto:${submission.authorEmail}`}
                className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted hover:text-brass"
              >
                <Mail size={13} className="shrink-0" />
                {submission.authorEmail}
              </a>
            </div>
            <IconButton
              type="button"
              size="sm"
              variant="outline"
              aria-label="Close"
              onClick={onClose}
            >
              <X size={20} />
            </IconButton>
          </header>

          <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
            {submission.title && (
              <h2 className="font-display text-3xl leading-tight text-ink">{submission.title}</h2>
            )}

            {submission.description && (
              <p className="mt-3 text-sm leading-relaxed text-muted">{submission.description}</p>
            )}

            {submission.tags.length > 0 && (
              <HashtagsContainer tags={submission.tags} />
            )}

            <div className="mt-6 border-t border-line pt-6 text-sm">
              <EditorTextReadOnly content={submission.content} />
            </div>
          </div>

          {submission.status === 'pending' && (
            <footer className="border-t border-line bg-surface px-5 py-4 sm:px-7">
              <ReviewActions key={submission._id} submission={submission} onDone={onClose} />
            </footer>
          )}
        </div>
      )}
    </Drawer>
  );
}

export default function SubmissionQueue() {
  const verified = useSelector((state: RootState) => state.auth.verified);
  const [page, setPage] = useState(1);
  const [isReading, setIsReading] = useState(false);
  // Kept while the panel closes, so it does not go blank on the way out.
  const [selected, setSelected] = useState<Submission | null>(null);

  const { data, isLoading, isError, refetch } = useGetSubmissionsQuery({ page, limit: 10 }, verified);

  if (isLoading) {
    return <AdminManageSectionSkeleton count={3} />;
  }

  if (isError) {
    return (
      <LoadError title="Failed to load the queue." onRetry={refetch} />
    );
  }

  const submissions = data?.data ?? [];
  const pagination = data?.pagination;

  // Reviewing the last piece of the last page leaves that page empty.
  if (pagination && pagination.pages > 0 && page > pagination.pages) setPage(pagination.pages);

  if (submissions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line px-6 py-16 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-surface-2 text-muted">
          <Inbox size={22} />
        </span>
        <p className="mt-4 font-display text-2xl text-ink">The queue is empty.</p>
        <p className="mt-2 text-sm text-muted">New pieces will wait here for your read.</p>
      </div>
    );
  }

  return (
    <section>
      <p className="mb-4 text-sm text-muted">
        {pagination?.total ?? submissions.length}{' '}
        {(pagination?.total ?? submissions.length) === 1 ? 'piece' : 'pieces'} waiting
      </p>

      <ul className="t-reveal overflow-hidden rounded-xl border border-line bg-surface">
        {submissions.map((submission) => (
          <SubmissionCard
            key={submission._id}
            submission={submission}
            onRead={() => {
              setSelected(submission);
              setIsReading(true);
            }}
          />
        ))}
      </ul>

      {pagination && pagination.pages > 1 && (
        <div className="mt-5 flex items-center justify-between gap-4">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Newer
          </Button>
          <p className="text-xs text-muted">
            Page {pagination.page} of {pagination.pages}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={page >= pagination.pages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Older
          </Button>
        </div>
      )}

      <SubmissionDrawer open={isReading} submission={selected} onClose={() => setIsReading(false)} />
    </section>
  );
}
