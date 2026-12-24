'use client';

import 'lenis/dist/lenis.css';
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';
import Lenis from 'lenis';
import { cancelFrame, frame, type FrameData } from 'framer-motion';
import { useCalmMotion } from './useCalmMotion';

/** Height of the fixed header, kept free above a section we scroll to. */
const HEADER_HEIGHT = 76;

type ScrollToSection = (section: HTMLElement) => void;

const SmoothScrollContext = createContext<ScrollToSection>((section) => section.scrollIntoView());

export const useScrollToSection = () => useContext(SmoothScrollContext);

/**
 * Soft scrolling for the page inside it. Lenis moves the page in the same frame
 * loop that Framer Motion reads the scroll position in, so the scroll-linked
 * parts never run one frame behind. Touch keeps the scrolling of the phone.
 */
export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const calm = useCalmMotion();

  useEffect(() => {
    if (calm) return;

    const lenis = new Lenis({
      lerp: 0.09,
      // Without this, a page opened mid-glide would start scrolled down.
      stopInertiaOnNavigate: true,
      // An open menu or dialog locks the page. Leave its own scrolling alone.
      prevent: () => document.body.style.overflow === 'hidden',
    });
    const update = ({ timestamp }: FrameData) => lenis.raf(timestamp);

    lenisRef.current = lenis;
    frame.update(update, true);

    return () => {
      cancelFrame(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [calm]);

  const scrollToSection = useCallback<ScrollToSection>((section) => {
    const top = Math.max(0, section.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(top, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    } else {
      window.scrollTo({ top, behavior: 'auto' });
    }
  }, []);

  return <SmoothScrollContext.Provider value={scrollToSection}>{children}</SmoothScrollContext.Provider>;
}
