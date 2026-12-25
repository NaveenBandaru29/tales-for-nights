"use client";

import { useGetTaleByIdQuery } from "@/app/hooks/queries/useTalesQuery";
import { useCurrentUser } from "@/app/hooks/useCurrentUser";
import Link from "next/link";
import LinkButton from "@/app/components/ui/LinkButton";
import { ChevronLeft, ChevronRight, ArrowLeft, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { TaleDetailSkeleton } from "../ui/Loader";
import LocalDate from "@/app/components/ui/LocalDate";
import { useHydrated } from "@/app/hooks/useHydrated";
import EditorTextReadOnly from "../common/CustomEditor/EditorTextReadOnly";
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import { motion } from "framer-motion";
import { contentEnter } from "@/app/utils/motion";
import IconButton from '@/app/components/ui/IconButton';
import CommentCount, { commentCountClass, commentCountLabel } from '@/app/components/reactions/CommentCount';
import Comments, { COMMENTS_ID } from '@/app/components/reactions/Comments';
import LikeButton from '@/app/components/reactions/LikeButton';
import { hiddenLabel } from '@/app/utils/hiddenLabel';
import QuoteCardButton from '@/app/components/ui/QuoteCardButton';

interface TaleDetailProps {
  id: string;
}

export default function TaleDetail({ id }: TaleDetailProps) {
  const { data, isLoading, error } = useGetTaleByIdQuery(id);
  const { canManage } = useCurrentUser();
  const hydrated = useHydrated();
  const router = useRouter();
  const [prevTale, tale, nextTale] = data ?? [null, null, null];
  const isManager = canManage(tale);

  // An error has no data, so this check must come before the loading one.
  if (error) {
    return (
      <div className="mx-auto my-8 max-w-3xl rounded-xl border border-danger/30 bg-surface p-6 text-center sm:p-8">
        <p className="font-display text-2xl text-ink">Failed to load the tale.</p>
        <p className="mt-2 text-sm text-muted">Please try again later.</p>
        <LinkButton href="/tales" variant="secondary" className="mt-6">
          <ArrowLeft size={18} /> Back to all tales
        </LinkButton>
      </div>
    );
  }

  // Keep the old tale on screen while a refetch runs; only an empty first load
  // shows the skeleton.
  if (isLoading || !data?.length) {
    return <TaleDetailSkeleton />;
  }

  if (!tale) {
    return (
      <div className="mx-auto my-16 max-w-3xl px-4 text-center">
        <p className="font-display text-3xl text-ink">Tale not found.</p>
        <LinkButton href="/tales" variant="secondary" className="mt-6">
          <ArrowLeft size={18} /> Back to all tales
        </LinkButton>
      </div>
    );
  }

  const navigateToTaleById = (taleId: string | undefined) => {
    if (taleId) {
      router.push(`/tales/${taleId}`);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      {/* Side arrows, desktop only. The cards at the end of the tale do the same job on small screens. */}
      <div className="pointer-events-none absolute -left-16 top-0 hidden h-full lg:block">
        <div className="sticky top-1/2 -translate-y-1/2">
          <CustomTooltip title={prevTale?.title ? `Previous: ${prevTale.title}` : "Previous Tale"} placement="right">
            <IconButton
              onClick={() => navigateToTaleById(prevTale?._id)}
              disabled={!prevTale?._id}
              aria-label="Previous tale"
              variant="outline" className="pointer-events-auto"
            >
              <ChevronLeft size={18} />
            </IconButton>
          </CustomTooltip>
        </div>
      </div>

      <div className="pointer-events-none absolute -right-16 top-0 hidden h-full lg:block">
        <div className="sticky top-1/2 -translate-y-1/2">
          <CustomTooltip title={nextTale?.title ? `Next: ${nextTale.title}` : "Next Tale"} placement="left">
            <IconButton
              onClick={() => navigateToTaleById(nextTale?._id)}
              disabled={!nextTale?._id}
              aria-label="Next tale"
              variant="outline" className="pointer-events-auto"
            >
              <ChevronRight size={18} />
            </IconButton>
          </CustomTooltip>
        </div>
      </div>

      <motion.article
        // Text sent with the page shows at once; the fade is for later visits.
        variants={contentEnter}
        initial={hydrated && "hidden"}
        animate="shown"
        className={`surface overflow-hidden ${!isManager && "select-none"}`}
      >
        <div className="px-5 py-8 sm:px-10 sm:py-12">

          {/* Back link */}
          <Link
            href="/tales"
            className="group inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-muted t-colors hover:text-ink"
          >
            <ArrowLeft size={16} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            All tales
          </Link>

          {/* Header */}
          <header className="mt-8 border-b border-line pb-8">
            <p className="text-[11px] tracking-[0.16em] text-muted">
              <LocalDate date={tale.createdAt} withTime />
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.08] text-ink sm:text-5xl">
              {tale.title}
            </h1>
            {tale.author && (
              <p className="mt-4 break-words text-sm text-muted">
                By <span className="text-ink">{tale.author}</span>
              </p>
            )}
          </header>

          {/* Description */}
          {tale.description && (
            <p className="mt-8 border-l-2 border-brass pl-5 font-display text-lg italic leading-relaxed text-muted sm:text-xl">
              {tale.description}
            </p>
          )}

          {/* Tags */}
          {tale.tags && tale.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-1.5">
              {tale.tags.map((tagLabel: string, index: number) => (
                <span className="chip" key={tagLabel + index}>
                  {tagLabel}
                </span>
              ))}
            </div>
          )}

          {/* Tale content */}
          <div className="tale-text mt-10 max-w-none break-words">
            <EditorTextReadOnly content={tale.content} />
          </div>

          {/* A draft takes no likes and no comments. */}
          {!hiddenLabel(tale) && (
            <div className="mt-10 flex">
              <LikeButton kind="tale" piece={tale} className="-ml-2" />
              <a href={`#${COMMENTS_ID}`} aria-label={commentCountLabel(tale.commentCount)} className={commentCountClass}>
                <CommentCount key={tale._id} count={tale.commentCount} />
              </a>
            </div>
          )}

          {/* Previous / Next */}
          <div className="mt-10 grid grid-cols-1 gap-3 border-t border-line pt-8 sm:grid-cols-2">
            {prevTale?._id ? (
              <Link
                href={`/tales/${prevTale._id}`}
                className="group flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-4 text-left t-press t-press--wide hover:bg-surface-2"
              >
                <ChevronLeft size={18} className="shrink-0 text-muted t-colors group-hover:text-brass" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-muted">Previous</span>
                  <span className="mt-1 truncate text-sm text-ink t-colors group-hover:text-brass">
                    {prevTale.title || "Previous Tale"}
                  </span>
                </span>
              </Link>
            ) : <div />}

            {nextTale?._id ? (
              <Link
                href={`/tales/${nextTale._id}`}
                className="group flex w-full items-center justify-end gap-3 rounded-xl border border-line bg-surface p-4 text-right t-press t-press--wide hover:bg-surface-2"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-muted">Next</span>
                  <span className="mt-1 truncate text-sm text-ink t-colors group-hover:text-brass">
                    {nextTale.title || "Next Tale"}
                  </span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-muted t-colors group-hover:text-brass" />
              </Link>
            ) : <div />}
          </div>
        </div>

        {/* Footer actions */}
        <footer className="flex flex-col items-stretch gap-3 border-t border-line bg-surface-2 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <LinkButton href="/tales" variant="secondary">
            <ArrowLeft
              size={18}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Back to all tales
          </LinkButton>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <QuoteCardButton
              variant="button"
              content={tale.description || tale.content}
              html={!tale.description}
              title={tale.title}
              author={tale.author}
            />

            {isManager && (
              <LinkButton href={`/tales/edit/${tale._id}`} variant="primary">
                <Pencil size={18} />
                Edit tale
              </LinkButton>
            )}
          </div>
        </footer>
      </motion.article>

      {!hiddenLabel(tale) && (
        <section id={COMMENTS_ID} aria-labelledby="comments-title" className="surface mt-8 scroll-mt-28 px-5 py-8 sm:px-10">
          <h2 id="comments-title" className="mb-5 font-display text-2xl text-ink">Comments</h2>
          <Comments key={tale._id} kind="tale" pieceId={tale._id} />
        </section>
      )}
    </div>
  );
}
