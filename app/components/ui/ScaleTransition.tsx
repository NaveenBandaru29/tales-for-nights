'use client';

import { forwardRef } from 'react';
import { Fade, type FadeProps } from '@mui/material';

export const OPEN_MS = 250;
export const CLOSE_MS = 150;
const EASE = 'var(--ease-smooth-out)';

/** The page behind a pop-up takes clicks again as soon as the pop-up starts to close. */
const letClicksThrough = (node: HTMLElement, through: boolean) => {
  const popUp = node.closest<HTMLElement>('.MuiModal-root');
  if (popUp) popUp.style.pointerEvents = through ? 'none' : '';
};

const reducesMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A fade that also grows from `from`. It closes faster than it opens, and turns around halfway. */
function scaleFrom(from: number) {
  const ScaleTransition = forwardRef<HTMLElement, FadeProps>(function ScaleTransition(props, ref) {
    const scaleTo = (node: HTMLElement, scale: number, ms: number) => {
      if (reducesMotion()) {
        node.style.scale = '';
        return;
      }
      // Fade has just set its own transition. The scale has to run beside it.
      node.style.transition = `opacity ${ms}ms ${EASE}, scale ${ms}ms ${EASE}`;
      node.style.scale = String(scale);
    };

    return (
      <Fade
        ref={ref}
        {...props}
        timeout={{ enter: OPEN_MS, exit: CLOSE_MS }}
        onEnter={(node, isAppearing) => {
          // A pop-up that opens again while it closes goes on from where it is.
          if (!node.style.scale && !reducesMotion()) {
            node.style.scale = String(from);
            void node.offsetWidth;
          }
          scaleTo(node, 1, OPEN_MS);
          letClicksThrough(node, false);
          props.onEnter?.(node, isAppearing);
        }}
        onEntered={(node, isAppearing) => {
          // Left in place, it would hold fixed parts inside the pop-up.
          node.style.scale = '';
          props.onEntered?.(node, isAppearing);
        }}
        onExit={(node) => {
          scaleTo(node, from, CLOSE_MS);
          letClicksThrough(node, true);
          props.onExit?.(node);
        }}
        onExited={(node) => {
          node.style.scale = '';
          props.onExited?.(node);
        }}
      />
    );
  });
  return ScaleTransition;
}

/** For a pop-up in the middle of the screen. */
export const DialogTransition = scaleFrom(0.96);
/** For a menu or a tip that grows from its button. */
export const MenuTransition = scaleFrom(0.97);
