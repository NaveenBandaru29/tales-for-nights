import { after, NextRequest } from 'next/server';
import { sendMail, siteUrl } from '@/app/lib/mailer';
import type { SubmissionKind } from '@/app/models/Submission';

export interface AuthorNotice {
  kind: SubmissionKind;
  authorName: string;
  authorEmail: string;
  title?: string | null;
  reviewNote?: string | null;
}

export type ReviewOutcome =
  | { action: 'published'; publishedId: string }
  | { action: 'scheduled'; publishAt: Date }
  | { action: 'rejected' };

const KIND_LABELS: Record<SubmissionKind, string> = {
  tale: 'Tale',
  raw: 'Raw',
  charm: 'Charm',
};

// Only tales have their own page; raws and charms live in their list.
const SECTION_PATHS: Record<SubmissionKind, string> = {
  tale: '/tales',
  raw: '/raw',
  charm: '/charm',
};

// Date only, in the site's shape: 18-Dec-2026.
function formatDay(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  return `${day}-${month}-${date.getUTCFullYear()}`;
}

function withSite(path: string, site: string): string {
  return site ? `${site}${path}` : path;
}

// Send the author's answer after the admin gets the reply, so a slow mail
// server never delays the review. A failure here is logged only.
export function notifyAuthorOfReview(
  request: NextRequest,
  notice: AuthorNotice,
  outcome: ReviewOutcome
) {
  after(() => sendAuthorNotice(notice, outcome, siteUrl(request)));
}

export async function sendAuthorNotice(
  notice: AuthorNotice,
  outcome: ReviewOutcome,
  site = ''
): Promise<void> {
  const noun = KIND_LABELS[notice.kind].toLowerCase();
  const piece = notice.title ? ` "${notice.title}"` : '';
  const note = notice.reviewNote ? `\n\nA note from the editor:\n${notice.reviewNote}` : '';

  let subject: string;
  let body: string;

  if (outcome.action === 'rejected') {
    subject = `About your ${noun} for Tales for Nights`;
    body = [
      `Hi ${notice.authorName},`,
      '',
      `Thank you for sending your ${noun}${piece} to Tales for Nights. After reading it, we will not publish it.${note}`,
      '',
      'You are welcome to send another piece at any time.',
      '',
      'Tales for Nights',
    ].join('\n');
  } else if (outcome.action === 'scheduled') {
    subject = `Your ${noun} was accepted for Tales for Nights`;
    body = [
      `Hi ${notice.authorName},`,
      '',
      `Your ${noun}${piece} was accepted. It will go live on ${formatDay(outcome.publishAt)}.${note}`,
      '',
      `Find it here on that day: ${withSite(SECTION_PATHS[notice.kind], site)}`,
      '',
      'Tales for Nights',
    ].join('\n');
  } else {
    const path = notice.kind === 'tale' ? `/tales/${outcome.publishedId}` : SECTION_PATHS[notice.kind];
    subject = `Your ${noun} is live on Tales for Nights`;
    body = [
      `Hi ${notice.authorName},`,
      '',
      `Your ${noun}${piece} is now live on Tales for Nights.${note}`,
      '',
      `Read it here: ${withSite(path, site)}`,
      '',
      'Thank you for sharing your words.',
      '',
      'Tales for Nights',
    ].join('\n');
  }

  await sendMail({
    to: notice.authorEmail,
    replyTo: process.env.ADMIN_EMAIL,
    subject,
    text: body,
  });
}
