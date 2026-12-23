"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useHydrated } from '@/app/hooks/useHydrated';

const navLinks = [
  { label: "Tales", path: "/tales", show: true },
  { label: "Charm", path: "/charm", show: true },
  { label: "Venom", path: "/raw", show: true },
];

const NavTags = () => {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

  // The landing page has its own section cards.
  if (pathname === "/") return null;

  return (
    <div className="mb-6 flex items-center gap-1.5 overflow-x-auto pb-1 sm:hidden">
      {navLinks.map((link) => (
        link.show && (
          <Link
            key={link.path}
            href={link.path}
            className="relative shrink-0 rounded-full px-4 py-2 text-sm transition-colors duration-200"
          >
            <span className={`relative z-10 ${isActive(link.path) ? "text-ink" : "text-muted"}`}>
              {link.label}
            </span>
            {/* The ready-made 404 page does not know its address, so the pill waits for the browser. */}
            {hydrated && isActive(link.path) && (
              <motion.span
                layoutId="navtags-active-pill"
                className="absolute inset-0 rounded-full border border-line bg-surface-2"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
          </Link>
        )
      ))}
    </div>
  );
};

export default NavTags;
