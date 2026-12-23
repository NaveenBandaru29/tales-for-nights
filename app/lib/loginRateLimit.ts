import type { NextRequest } from 'next/server';
import LoginAttempt from '../models/LoginAttempt';

// A wrong password counts against the IP and the username. Five misses in
// fifteen minutes stop further tries from either one. The window then closes
// and a correct login works again.
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const MAX_LOGIN_FAILURES = 5;

/** One key for the caller's address, one for the name they typed. */
export function loginAttemptKeys(ip: string, username: string): string[] {
  return [`ip:${ip}`, `user:${username.trim().toLowerCase()}`];
}

export function clientIp(request: NextRequest): string {
  // Vercel and most proxies put the real address first in this header.
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

/** True when this IP or username has used up its five tries. */
export async function isLoginBlocked(keys: string[]): Promise<boolean> {
  const blocked = await LoginAttempt.countDocuments({
    key: { $in: keys },
    count: { $gte: MAX_LOGIN_FAILURES },
    expiresAt: { $gt: new Date() },
  });

  return blocked > 0;
}

/** Add one miss to each key. An old window starts again from one. */
export async function recordLoginFailure(keys: string[]): Promise<void> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + LOGIN_WINDOW_MS);

  await Promise.all(
    keys.map(async (key) => {
      const attempt = await LoginAttempt.findOne({ key });

      if (!attempt || attempt.expiresAt <= now) {
        await LoginAttempt.updateOne(
          { key },
          { $set: { count: 1, expiresAt } },
          { upsert: true }
        );
        return;
      }

      attempt.count += 1;
      await attempt.save();
    })
  );
}

/** A correct password clears the misses for this IP and username. */
export async function clearLoginFailures(keys: string[]): Promise<void> {
  await LoginAttempt.deleteMany({ key: { $in: keys } });
}
