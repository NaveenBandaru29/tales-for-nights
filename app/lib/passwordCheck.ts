// lib/passwordCheck.ts
import { NextResponse } from 'next/server';
import { verifyPassword } from '../models/User';
import { LOGIN_WINDOW_MS, MAX_LOGIN_FAILURES, clearLoginFailures, takeSlot } from './loginRateLimit';

// Longer than any password an account can have.
const MAX_INPUT = 1000;

/**
 * Ask a signed-in user for their password again before a sensitive change.
 * Returns the answer to send when it is wrong, or null when it is right. The
 * limit has its own key, so misses here never block signing in.
 */
export async function refuseWrongPassword(userId: string, password: unknown, stored: string) {
  if (typeof password !== 'string' || !password) {
    return refuse('Type your current password.', 400);
  }

  const key = `password:${userId}`;
  if (!(await takeSlot(key, MAX_LOGIN_FAILURES, LOGIN_WINDOW_MS))) {
    return NextResponse.json(
      { success: false, error: `Too many attempts. Try again in ${LOGIN_WINDOW_MS / 60000} minutes.` },
      { status: 429, headers: { 'Retry-After': String(LOGIN_WINDOW_MS / 1000) } }
    );
  }

  // Not a 401: the session is fine, only this password is wrong.
  if (password.length > MAX_INPUT || !(await verifyPassword(password, stored))) {
    return refuse('The current password is wrong.', 403);
  }

  await clearLoginFailures([key]);
  return null;
}

function refuse(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}
