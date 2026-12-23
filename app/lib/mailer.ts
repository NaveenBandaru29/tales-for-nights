import nodemailer, { Transporter } from 'nodemailer';
import type { NextRequest } from 'next/server';

// The mail server is read from the environment, so any SMTP provider works
// (for example a Gmail app password on smtp.gmail.com:465).
const DEFAULT_PORT = 465;

let transporter: Transporter | null = null;

export interface Mail {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export function siteUrl(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, '');
  return request.nextUrl.origin;
}

function getTransporter(): Transporter | null {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || DEFAULT_PORT;
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  return transporter;
}

// Never throws: a mail failure is logged and the caller carries on.
export async function sendMail(mail: Mail): Promise<void> {
  const transport = getTransporter();
  if (!transport) {
    console.warn('Mail skipped: set SMTP_HOST, SMTP_USER and SMTP_PASS.');
    return;
  }

  const from = process.env.EMAIL_FROM || `Tales for Nights <${process.env.SMTP_USER}>`;

  try {
    await transport.sendMail({
      from,
      to: mail.to,
      replyTo: mail.replyTo,
      subject: mail.subject,
      text: mail.text,
    });
  } catch (error) {
    console.error('Mail failed:', error);
  }
}
