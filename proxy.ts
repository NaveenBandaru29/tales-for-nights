import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/app/lib/jwt';

// Guard the admin pages on the server. The login route also stores the token
// in a cookie, because Proxy cannot read localStorage. Each admin API route
// still checks the role on its own.
export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const user = token ? verifyToken(token) : null;

  if (user?.isAdmin) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL('/', request.url));
}

export const config = {
  matcher: ['/admin/:path*'],
};
