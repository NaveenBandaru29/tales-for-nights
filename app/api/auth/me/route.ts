// app/api/auth/me/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getTokenFromRequest } from '../../../lib/jwt';
import { getActiveUser } from '../../../lib/session';

export async function GET(request: NextRequest) {
  try {
    const user = await getActiveUser(request);

    if (!user) {
      const response = NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
      // This token no longer counts, so drop the cookie. Proxy would treat
      // this visitor as signed in otherwise.
      if (getTokenFromRequest(request)) response.cookies.delete('token');
      return response;
    }

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Auth check error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
