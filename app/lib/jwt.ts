// lib/jwt.ts
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_EXPIRES_IN = '24h';

export interface JwtPayload {
  userId: string;
  username: string;
  isAdmin: boolean;
  // Missing on tokens issued before this field existed; read it as 0.
  tokenVersion?: number;
  /** Set by `jwt.sign`: when the token ends, in seconds. */
  exp?: number;
}

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set. Add it to .env.local.');
  }
  return secret;
}

export function generateToken(payload: Omit<JwtPayload, 'exp'>): string {
  return jwt.sign(payload, getSecret(), { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, getSecret(), { algorithms: ['HS256'] }) as JwtPayload;
  } catch {
    return null;
  }
}

/** The login token. It is only in an httpOnly cookie, so no script can read it. */
export function getTokenFromRequest(req: NextRequest): string | null {
  return req.cookies.get('token')?.value || null;
}

/**
 * True when another site makes the browser send a change. The browser adds the
 * cookie on its own, so the cookie alone does not prove that our page asked.
 * `SameSite=Lax` already stops most of this; the header covers the rest.
 */
export function isForeignChange(req: NextRequest): boolean {
  if (req.method === 'GET' || req.method === 'HEAD') return false;
  const site = req.headers.get('sec-fetch-site');
  return site === 'cross-site' || site === 'same-site';
}
