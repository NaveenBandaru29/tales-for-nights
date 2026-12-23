import type { NextRequest } from 'next/server';
import LoginAttempt from '../models/LoginAttempt';

// Each try takes a slot for the IP and the username before the password is
// checked, so many tries at once cannot slip by. A correct password gives the
// slots back. Five misses in fifteen minutes stop further tries from either one
// until the window closes.
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const MAX_LOGIN_FAILURES = 5;

/** One key for the caller's address, one for the name they typed. */
export function loginAttemptKeys(ip: string, username: string): string[] {
  return [`ip:${ip}`, `user:${username.trim().toLowerCase()}`];
}

/** One key for the account itself, so its username and email share a limit. */
export function accountAttemptKey(userId: string): string {
  return `id:${userId}`;
}

/**
 * The caller's address. The sender can write anything into this header, and each
 * proxy adds the address it saw at the end, so only the last entry can be
 * trusted. Vercel replaces the header with one address.
 */
export function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
  return forwarded || request.headers.get('x-real-ip')?.trim() || 'unknown';
}

/**
 * Count one use of this key and say whether it is still within the limit. One
 * database step does both, so many requests at the same moment cannot slip by.
 */
export async function takeSlot(key: string, max: number, windowMs: number): Promise<boolean> {
  const now = new Date();

  // The TTL index removes old rows only about once a minute.
  await LoginAttempt.deleteOne({ key, expiresAt: { $lte: now } });
  const row = await LoginAttempt.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + windowMs) } },
    { upsert: true, returnDocument: 'after' }
  ).lean();

  return row !== null && row.count <= max;
}

/** Give back one use, for a try that turned out not to be a miss. */
export async function releaseSlot(key: string): Promise<void> {
  await LoginAttempt.updateOne({ key, count: { $gt: 0 } }, { $inc: { count: -1 } });
}

/** A correct password clears the misses for this username and account. */
export async function clearLoginFailures(keys: string[]): Promise<void> {
  await LoginAttempt.deleteMany({ key: { $in: keys } });
}
