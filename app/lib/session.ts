// lib/session.ts
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import connectToDatabase from './mongodb';
import { generateToken, getTokenFromRequest, isForeignChange, verifyToken } from './jwt';
import { isTokenRevoked } from './revokedTokens';
import User, { type IUser } from '../models/User';

export interface ActiveUser {
  id: string;
  username: string;
  name: string;
  isAdmin: boolean;
}

/**
 * The signed-in user as the database knows them now, or null. The token only
 * says who is asking: a deactivated user, a token from before the last
 * `tokenVersion` bump, or a token that was logged out is refused even while the
 * JWT itself is still valid.
 */
async function findActiveUser(token: string | null | undefined): Promise<ActiveUser | null> {
  const payload = token ? verifyToken(token) : null;
  if (!token || !payload) return null;

  await connectToDatabase();

  // Accounts from before `isActive` have no value and count as active.
  const [user, isRevoked] = await Promise.all([
    User.findOne({ _id: payload.userId, isActive: { $ne: false } }).select(
      'username name isAdmin tokenVersion'
    ),
    isTokenRevoked(token),
  ]);
  if (!user || isRevoked) return null;

  // Old tokens and old accounts have no version. Both count as 0.
  if ((user.tokenVersion ?? 0) !== (payload.tokenVersion ?? 0)) return null;

  return {
    id: user._id.toString(),
    username: user.username,
    name: user.name ?? '',
    isAdmin: user.isAdmin,
  };
}

/**
 * Sign this browser in as the user. The token goes in an httpOnly cookie only.
 * Never put it in the body: a script on the page could read it there.
 */
export function setSessionCookie(
  response: NextResponse,
  user: Pick<IUser, 'username' | 'isAdmin' | 'tokenVersion'> & { _id: unknown }
) {
  const token = generateToken({
    userId: String(user._id),
    username: user.username,
    isAdmin: user.isAdmin,
    tokenVersion: user.tokenVersion ?? 0,
  });

  response.cookies.set('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24,
  });
}

/** The signed-in user of an API request, or null. */
export async function getActiveUser(request: NextRequest): Promise<ActiveUser | null> {
  return isForeignChange(request) ? null : findActiveUser(getTokenFromRequest(request));
}

/** The same for a page rendered on the server, which has no request object. */
export async function getPageUser(): Promise<ActiveUser | null> {
  return findActiveUser((await cookies()).get('token')?.value);
}

/** Who the login cookie names, without asking the database. Only for `SignedInHint`. */
export async function getSignedInHint(): Promise<Pick<ActiveUser, 'id' | 'isAdmin'> | null> {
  const token = (await cookies()).get('token')?.value;
  const payload = token ? verifyToken(token) : null;
  return payload && { id: payload.userId, isAdmin: payload.isAdmin };
}

export async function isActiveAdmin(request: NextRequest): Promise<boolean> {
  const user = await getActiveUser(request);
  return user?.isAdmin ?? false;
}

/**
 * The answer for a change sent by another site, or null when the request is
 * fine. For routes that work without a session, such as login and logout.
 */
export function refuseForeignChange(request: NextRequest) {
  return isForeignChange(request)
    ? NextResponse.json({ success: false, error: 'Open the site to do this.' }, { status: 403 })
    : null;
}
