// Where to go after login. The path is in the address (`?next=`), and anyone can
// write a link to the login page, so only a page of this site is accepted.

const HERE = 'http://here';

/** The path when it leads to a page of this site, else null. */
export function safeReturnPath(value: string | null | undefined): string | null {
  // A browser reads "//site" and "/\site" as another site, and drops tabs and line ends.
  if (!value || !/^\/(?![/\\])/.test(value) || /[\u0000-\u001F\\]/.test(value)) return null;

  const url = URL.canParse(value, HERE) ? new URL(value, HERE) : null;
  if (url?.origin !== HERE) return null;
  // The login and sign-up pages send a signed-in person away again.
  if (url.pathname === '/login' || url.pathname === '/signup') return null;
  // "/.//site" is on this site here, but its path comes out as "//site".
  const path = url.pathname + url.search + url.hash;
  return path.startsWith('//') ? null : path;
}

/** A link to `page` that remembers where to go after login. */
export function withReturnPath(page: string, next: string | null) {
  return next ? `${page}${page.includes('?') ? '&' : '?'}next=${encodeURIComponent(next)}` : page;
}

/** The return path in the address of this page. Only in the browser. */
export const currentReturnPath = () =>
  safeReturnPath(new URLSearchParams(window.location.search).get('next'));
