import type { Variants } from 'framer-motion';

// The motion values of globals.css, for Framer Motion and MUI. Seconds, not milliseconds.

/** The same curve as --ease-smooth-out. */
export const EASE_SMOOTH_OUT = [0.22, 1, 0.36, 1] as const;

/** A panel from the side of the screen. It leaves faster than it comes. */
export const PANEL_OPEN = 0.4;
export const PANEL_CLOSE = 0.25;

/**
 * Content that comes onto the page. In a list, give each item its place as `custom`:
 * the items follow each other closely, and a long list does not wait longer.
 */
export const contentEnter: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: (place: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: EASE_SMOOTH_OUT, delay: 0.05 * Math.sqrt(place) },
  }),
};

// Cuts above and below only, so the glow of a new comment may reach past the sides.
const CUT = 'inset(0px -12px)';

/**
 * One item that joins or leaves a page: it makes its own room, and gives it back. Put it on a
 * motion element inside AnimatePresence, and the padding on an element inside that one.
 */
export const rowMotion = {
  initial: { height: 0, opacity: 0, clipPath: CUT },
  animate: {
    height: 'auto',
    opacity: 1,
    transition: { duration: 0.25, ease: EASE_SMOOTH_OUT },
    // Left on, it would cut the focus ring of the buttons inside.
    transitionEnd: { clipPath: 'none' },
  },
  exit: { height: 0, opacity: 0, clipPath: CUT, transition: { duration: 0.15, ease: EASE_SMOOTH_OUT } },
};
