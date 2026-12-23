import { after, NextRequest } from 'next/server';
import { sendMail, siteUrl } from '@/app/lib/mailer';

export interface AdminNotice {
  kind: string;
  authorName: string;
  authorEmail: string;
  title?: string;
  preview: string;
}

// Send the notice after the reader gets the reply, so a slow mail server never
// delays the send. A failure here is logged and never reaches the reader.
export function notifyAdminOfSubmission(request: NextRequest, notice: AdminNotice) {
  after(() => sendAdminNotice(notice, siteUrl(request)));
}

export async function sendAdminNotice(notice: AdminNotice, site = ''): Promise<void> {
  const to = process.env.ADMIN_EMAIL;

  if (!to) {
    console.warn('Admin notice skipped: set ADMIN_EMAIL.');
    return;
  }

  const subject = `New ${notice.kind}: ${notice.title || notice.authorName}`;
  const lines = [
    `${notice.authorName} <${notice.authorEmail}> sent a ${notice.kind}.`,
    notice.title ? `Title: ${notice.title}` : null,
    '',
    notice.preview,
    '',
    site ? `Read it in the review queue: ${site}/admin/submissions` : null,
  ].filter((line) => line !== null);

  await sendMail({
    to,
    replyTo: notice.authorEmail,
    subject,
    text: lines.join('\n'),
  });
}
