// middleware.ts
import { NextResponse } from 'next/server';

// The admin pages are guarded on the client (AuthGuard) and every write goes
// through an API route that checks the admin role. The token lives in
// localStorage, so middleware cannot read it here.
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
