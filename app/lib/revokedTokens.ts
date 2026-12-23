// lib/revokedTokens.ts
import { createHash } from 'crypto';
import LoginAttempt from '../models/LoginAttempt';
import { verifyToken } from './jwt';

// A login token stays valid for 24 hours. After a logout its hash is kept until
// then, so a copy of the cookie is useless. The rows share the collection of
// the login limit, which removes them on its own when they expire.
const revokedKey = (token: string) => `logout:${createHash('sha256').update(token).digest('hex')}`;

export async function revokeToken(token: string): Promise<void> {
  const exp = verifyToken(token)?.exp;
  if (!exp) return;

  await LoginAttempt.updateOne(
    { key: revokedKey(token) },
    { $set: { count: 1, expiresAt: new Date(exp * 1000) } },
    { upsert: true }
  );
}

export async function isTokenRevoked(token: string): Promise<boolean> {
  return (await LoginAttempt.exists({ key: revokedKey(token) })) !== null;
}
