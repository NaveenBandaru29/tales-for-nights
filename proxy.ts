import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/app/lib/jwt';
import { taleExists } from '@/app/lib/tales';

const ADMIN_PATHS = ['/submissions', '/users'];

/** The longest a tale page waits for the check of its address. */
const TALE_CHECK_MS = 3000;

function isUnder(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/** Where a page of the old admin area lives now. */
function newAdminPath(pathname: string): string {
  if (isUnder(pathname, '/admin/create')) return '/tales/new';
  if (isUnder(pathname, '/admin/submissions')) return '/submissions';

  const edit = pathname.match(/^\/admin\/edit\/([^/]+)/);
  return edit ? `/tales/edit/${edit[1]}` : '/dashboard';
}

/** The ID in `/tales/<id>`, or null for any other address. */
function taleId(pathname: string): string | null {
  const id = pathname.match(/^\/tales\/([^/]+)\/?$/)?.[1];
  return id && id !== 'new' ? id : null;
}

// Guard the signed-in pages on the server. The login token is in an
// httpOnly cookie. This checks the JWT only; each API route checks the account
// in the database on its own.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url));

  // The new address runs through the guards below on the next request.
  if (isUnder(pathname, '/admin')) return redirectTo(newAdminPath(pathname));

  const token = request.cookies.get('token')?.value;
  const user = token ? verifyToken(token) : null;

  // The page starts to load with status 200 before it knows whether the tale
  // exists, so a wrong address gets its 404 here.
  const id = taleId(pathname);
  if (id) {
    // When the check fails or is slow, the page decides.
    const exists = await Promise.race([
      taleExists(id, !user),
      new Promise<true>((resolve) => setTimeout(resolve, TALE_CHECK_MS, true)),
    ]).catch(() => true);
    return exists
      ? NextResponse.next()
      : NextResponse.rewrite(new URL('/not-found', request.url), { status: 404 });
  }

  // Guests send pieces for review; an account publishes from the dashboard.
  if (pathname === '/submit') {
    return user ? redirectTo('/dashboard') : NextResponse.next();
  }

  if (!user) return redirectTo('/login');

  if (!user.isAdmin && ADMIN_PATHS.some((base) => isUnder(pathname, base))) {
    return redirectTo('/dashboard');
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/dashboard/:path*',
    '/submit',
    '/tales/new',
    // Only a page load has a status that matters, not a click inside the app.
    {
      source: '/tales/:id',
      missing: [
        { type: 'header', key: 'rsc' },
        { type: 'header', key: 'next-router-prefetch' },
      ],
    },
    '/tales/edit/:path*',
    '/submissions/:path*',
    '/users/:path*',
    '/account/:path*',
  ],
};
