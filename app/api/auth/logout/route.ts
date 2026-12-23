// app/api/auth/logout/route.ts
import { NextResponse } from 'next/server';

// Clear the cookie that Proxy reads for the admin pages.
export async function POST() {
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
