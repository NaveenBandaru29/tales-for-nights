import React from 'react';
import Link from 'next/link';
import FooterLinks from './FooterLinks';

const Footer = () => {
  return (
    <footer className="w-full border-t border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:grid-cols-[1.8fr_1fr_1fr_1fr] md:gap-x-10">
          <div className="col-span-full md:col-span-1">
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

          <FooterLinks />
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
