'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useHydrated } from '@/app/hooks/useHydrated';
import type { RootState } from '@/app/store';

interface FooterLink {
  label: string;
  href: string;
}

const readLinks: FooterLink[] = [
  { label: 'Tales', href: '/tales' },
  { label: 'Charm', href: '/charm' },
  { label: 'Venom', href: '/raw' },
];

const siteLinks: FooterLink[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
];

// An account publishes straight to the site, so the send page is for guests.
const guestSiteLinks: FooterLink[] = [
  ...siteLinks,
  { label: 'Send your words', href: '/submit' },
];

const guestLinks: FooterLink[] = [
  { label: 'Login', href: '/login' },
  { label: 'Sign up', href: '/signup' },
];

const memberLinks: FooterLink[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'New tale', href: '/tales/new' },
  { label: 'Account settings', href: '/account' },
];

const adminLinks: FooterLink[] = [
  ...memberLinks,
  { label: 'Review queue', href: '/submissions' },
  { label: 'Users', href: '/users' },
];

interface FooterColumnProps {
  title: string;
  links: FooterLink[];
  currentPath: string | null;
  className?: string;
}

function FooterColumn({ title, links, currentPath, className }: FooterColumnProps) {
  return (
    <nav aria-label={title} className={className}>
      <h2 className="text-sm font-bold uppercase tracking-widest!">{title}</h2>
      <ul className="mt-2.5 flex flex-col">
        {links.map(({ label, href }) => {
          const isCurrent = currentPath === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-block py-2 text-sm transition-colors duration-200 md:py-1.5 ${isCurrent ? 'text-brass' : 'text-muted hover:text-ink'
                  }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function FooterLinks() {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const verified = useSelector((state: RootState) => state.auth.verified);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const isAdmin = useSelector((state: RootState) => Boolean(state.auth.user?.isAdmin));

  const isSignedIn = hydrated && verified;
  // A saved user may still be waiting for its check, so do not offer Login yet.
  const isPending = !hydrated || (!verified && isAuthenticated);
  // The ready-made 404 page does not know its address, so the mark waits for the browser.
  const currentPath = hydrated ? pathname : null;
  const signedInLinks = isAdmin ? adminLinks : memberLinks;

  return (
    <>
      <FooterColumn title="Read" links={readLinks} currentPath={currentPath} />
      <FooterColumn title="Site" links={isSignedIn ? siteLinks : guestSiteLinks} currentPath={currentPath} />
      {/* Until the account is known, the column only holds its place. */}
      <FooterColumn
        title="Account"
        links={isSignedIn ? signedInLinks : guestLinks}
        currentPath={currentPath}
        className={isPending ? 'invisible' : undefined}
      />
    </>
  );
}
