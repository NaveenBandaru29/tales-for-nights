import React from 'react';
import Link from 'next/link';

const readLinks = [
  { label: 'Tales', href: '/tales' },
  { label: 'Charm', href: '/charm' },
  { label: 'Venom', href: '/raw' },
];

const siteLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
];

const Footer = () => {
  return (
    <footer className="w-full border-t border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Link href="/" className="font-display text-xl text-ink">
              Tales For Nights
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              A quiet shelf of long tales, raw confessions, and small charms.
              Read slowly.
            </p>
            <p className="mt-4 font-display text-base italic text-muted">
              I walk, I weep, I write.
            </p>
          </div>

          <nav aria-label="Read">
            <h2 className="text-sm font-bold uppercase tracking-widest!">
              Read
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {readLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors duration-200 hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Site">
            <h2 className="text-sm font-bold uppercase tracking-widest!">
              Site
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {siteLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors duration-200 hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} Tales For Nights. All rights
            reserved.
          </p>
          <p>Written by hand, read by night.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
