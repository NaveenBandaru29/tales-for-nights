'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Pin } from 'lucide-react';
import Button from '@/app/components/ui/Button';
import { CommentsSkeleton } from '@/app/components/ui/Loader';
import LocalDate from '@/app/components/ui/LocalDate';
import Unfold from '@/app/components/ui/Unfold';
import { useConfirm } from '@/app/context/ConfirmProvider';
import { useDeleteCommentMutation, usePinCommentMutation } from '@/app/hooks/mutations/useCommentMutation';
import { loadedComments, useRepliesQuery } from '@/app/hooks/queries/useCommentsQuery';
import { useCurrentUser } from '@/app/hooks/useCurrentUser';
import type { PieceComment, PieceKind } from '@/app/types';
import { EASE_SMOOTH_OUT, rowMotion } from '@/app/utils/motion';
import CommentForm from './CommentForm';

const actionClass =
  '-mx-2 inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-medium t-press hover:text-brass sm:min-h-8';

interface CommentRowProps {
  comment: PieceComment;
  /** Just posted by this reader: it glows for a moment. */
  isFresh?: boolean;
  /** Gets the button, so the focus can come back to it. */
  onReply?: (button: HTMLElement) => void;
  /** This reader has just pinned it: the pin drops in. */
  isJustPinned?: boolean;
  onPin?: () => void;
  onDelete: () => void;
}

/** One comment or reply: who, when, the words, and what this reader may do with it. */
function CommentRow({ comment, isFresh = false, isJustPinned = false, onReply, onPin, onDelete }: CommentRowProps) {
  if (comment.isDeleted) {
    return (
      <div className="t-reveal flex flex-wrap items-center gap-x-6">
        <p className="py-1 text-sm italic text-muted">This comment was deleted</p>
        {comment.canDelete && (
          <button type="button" onClick={onDelete} className={`${actionClass} text-muted`}>Delete replies</button>
        )}
      </div>
    );
  }

  return (
    <div className={isFresh ? 'fresh-glow' : ''}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
        <span className="min-w-0 break-words text-sm font-medium text-ink">{comment.name ?? 'A member'}</span>
        {comment.isWriter && <span className="chip text-brass">Writer</span>}
        {comment.isPinned && (
          <span className="chip text-brass">
            <Pin size={13} className={isJustPinned ? 'pin-drop' : ''} aria-hidden="true" />
            Pinned
          </span>
        )}
        <LocalDate date={comment.createdAt} />
      </p>
      {/* Text only: React shows any markup in it as written. */}
      <p className="mt-1 overflow-hidden whitespace-pre-line text-[0.9375rem] leading-relaxed text-ink [overflow-wrap:anywhere]">
        {comment.replyTo && (
          <span className="mr-1.5 text-brass">@{comment.replyTo.name ?? 'A member'}</span>
        )}
        {comment.text}
      </p>
      {(onReply || onPin || comment.canDelete) && (
        <div className="flex gap-6">
          {onReply && <button type="button" onClick={(event) => onReply(event.currentTarget)} className={`${actionClass} text-muted`}>Reply</button>}
          {onPin && <button type="button" onClick={onPin} className={`${actionClass} text-muted`}>{comment.isPinned ? 'Unpin' : 'Pin'}</button>}
          {comment.canDelete && <button type="button" onClick={onDelete} className={`${actionClass} text-muted`}>Delete</button>}
        </div>
      )}
    </div>
  );
}

interface CommentThreadProps {
  kind: PieceKind;
  pieceId: string;
  comment: PieceComment;
  /** Go to this comment and show its replies. */
  startOpen?: boolean;
  isFresh?: boolean;
  /** The comment at the top now. When it changes, the comments glide to their new places. */
  pinnedId?: string;
}

/** A main comment with its replies, which load when someone opens them. */
export default function CommentThread({
  kind,
  pieceId,
  comment,
  startOpen = false,
  isFresh = false,
  pinnedId,
}: CommentThreadProps) {
  const { user } = useCurrentUser();
  const confirm = useConfirm();
  const [isOpen, setIsOpen] = useState(startOpen);
  const [freshId, setFreshId] = useState<string>();
  const rowRef = useRef<HTMLLIElement>(null);
  const [replyTo, setReplyTo] = useState<PieceComment | null>(null);
  const replyButtonRef = useRef<HTMLElement>(null);
  const { mutateAsync: remove } = useDeleteCommentMutation(kind, pieceId);
  const { mutateAsync: pin } = usePinCommentMutation(kind, pieceId);
  const [isJustPinned, setIsJustPinned] = useState(false);

  const { replyCount } = comment;
  const showReplies = isOpen && replyCount > 0;
  const query = useRepliesQuery(kind, pieceId, comment._id, showReplies);
  const replies = loadedComments(query.data?.pages, 'oldest');

  useEffect(() => {
    if (startOpen) rowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [startOpen]);

  const handleDelete = (target: PieceComment) => {
    const takesReplies = target.deletesReplies && target.replyCount > 0;
    const many = target.replyCount === 1 ? '1 reply' : `${target.replyCount} replies`;
    const what = target.parentId ? 'reply' : 'comment';

    void confirm({
      actionType: 'delete',
      title: target.isDeleted ? 'Delete the replies?' : `Delete this ${what}?`,
      description: takesReplies
        ? `${target.isDeleted ? 'This deletes' : 'This also deletes'} ${many} under it. It cannot be undone.`
        : target.replyCount > 0
          ? 'Your words go away. The replies from others stay. It cannot be undone.'
          : 'It cannot be undone.',
      successMessage: target.isDeleted ? 'Replies deleted.' : `${what === 'reply' ? 'Reply' : 'Comment'} deleted.`,
      onConfirm: () => remove(target._id),
    });
  };

  const handlePin = () => {
    const pinned = !comment.isPinned;
    void confirm({
      actionType: pinned ? 'pin' : 'unpin',
      title: `${pinned ? 'Pin' : 'Unpin'} this comment?`,
      description: !pinned
        ? 'It goes back to its usual place.'
        : pinnedId
          ? 'It takes the place of the comment that is pinned now.'
          : 'Every reader sees it first.',
      successMessage: pinned ? 'Comment pinned.' : 'Pin removed.',
      onConfirm: async () => {
        setIsJustPinned(pinned);
        await pin({ commentId: comment._id, pinned });
      },
    });
  };

  const openReply = (target: PieceComment, button: HTMLElement) => {
    replyButtonRef.current = button;
    setReplyTo(target);
  };

  // The form goes away, and the keyboard would lose its place with it.
  const closeReply = () => {
    setReplyTo(null);
    replyButtonRef.current?.focus({ preventScroll: true });
  };

  /** The form under the comment or reply it answers. */
  const replyFormFor = (target: PieceComment) => (
    <AnimatePresence initial={false}>
      {user && replyTo?._id === target._id && (
        <motion.div key={target._id} {...rowMotion}>
          <div className="pt-2">
            <CommentForm
              kind={kind}
              pieceId={pieceId}
              replyTo={target}
              onCancel={closeReply}
              onPosted={({ _id }) => {
                closeReply();
                setIsOpen(true);
                setFreshId(_id);
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <motion.li
      ref={rowRef}
      {...rowMotion}
      layout="position"
      layoutDependency={pinnedId}
      transition={{ layout: { duration: 0.4, ease: EASE_SMOOTH_OUT } }}
    >
      <div className="py-4">
        <CommentRow
          comment={comment}
          isFresh={isFresh}
          isJustPinned={isJustPinned}
          onPin={comment.canPin ? handlePin : undefined}
          onReply={user ? (button) => openReply(comment, button) : undefined}
          onDelete={() => handleDelete(comment)}
        />
        {replyFormFor(comment)}

        {replyCount > 0 && (
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
            className={`${actionClass} gap-1 text-brass`}
          >
            {isOpen ? 'Hide' : 'View'} {replyCount === 1 ? '1 reply' : `${replyCount} replies`}
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform ease-smooth-out motion-reduce:transition-none ${isOpen ? 'rotate-180 duration-(--duration-fast)' : 'duration-(--duration-quick)'}`}
            />
          </button>
        )}

        <Unfold open={showReplies}>
          {(replyCount > 0 || isOpen) && (
            <div className="mt-1 border-l border-line pl-4 sm:pl-5">
              {query.isPending ? (
                <CommentsSkeleton count={Math.min(replyCount, 3)} />
              ) : query.isError && replies.length === 0 ? (
                <p role="alert" className="py-2 text-sm text-danger">
                  Could not load the replies.{' '}
                  <button type="button" className="underline underline-offset-4" onClick={() => void query.refetch()}>
                    Try again
                  </button>
                </p>
              ) : (
                <ul className="t-reveal">
                  <AnimatePresence initial={false}>
                    {replies.map((reply) => (
                      <motion.li key={reply._id} {...rowMotion}>
                        <div className="pb-3">
                          <CommentRow
                            comment={reply}
                            isFresh={reply._id === freshId}
                            onReply={user ? (button) => openReply(reply, button) : undefined}
                            onDelete={() => handleDelete(reply)}
                          />
                          {replyFormFor(reply)}
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
              {query.isFetchingNextPage && <CommentsSkeleton count={2} />}
              {query.hasNextPage && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="mt-2"
                  disabled={query.isFetchingNextPage}
                  onClick={() => void query.fetchNextPage()}
                >
                  Show more replies
                </Button>
              )}
            </div>
          )}
        </Unfold>
      </div>
    </motion.li>
  );
}
