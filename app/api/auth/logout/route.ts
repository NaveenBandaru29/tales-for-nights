// app/api/auth/logout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getTokenFromRequest } from '../../../lib/jwt';
import connectToDatabase from '../../../lib/mongodb';
import { revokeToken } from '../../../lib/revokedTokens';
import { refuseForeignChange } from '../../../lib/session';

// End this session: no copy of the token works any more, and the cookie goes.
// Only the server can clear it, because no script can touch it.
export async function POST(request: NextRequest) {
  const refused = refuseForeignChange(request);
  if (refused) return refused;

  const token = getTokenFromRequest(request);
  if (token) {
    try {
      await connectToDatabase();
      await revokeToken(token);
    } catch (error) {
      // Still clear the cookie, so this browser is signed out either way.
      console.error('Could not revoke the login token:', error);
    }
  }

  const response = NextResponse.json({ success: true });

  response.cookies.set('token', '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });

  return response;
}
