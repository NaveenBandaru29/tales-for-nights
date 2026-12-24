'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { chapters } from './chapters';
import { curveThrough, trailMarks, trailStops, type Point, type TrailMark } from './stardustGeometry';
import { useCalmMotion } from './useCalmMotion';

/** The trail is drawn down to this part of the window height. */
const DRAW_LINE = 0.74;
const SAMPLE_STEP = 4;

interface Trail {
  width: number;
  height: number;
  d: string;
  samples: Point[];
  marks: TrailMark[];
}

/** Last sample at or above `y`. The trail only runs down, so a binary search works. */
function sampleAbove(samples: Point[], y: number) {
  let low = 0;
  let high = samples.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (samples[middle].y <= y) low = middle;
    else high = middle - 1;
  }
  return low;
}

/**
 * A trail of stardust behind the chapters that draws itself while the reader
 * scrolls. Its parent must be positioned and hold the sections with the chapter ids.
 */
export default function StardustScrollPath() {
  const rootRef = useRef<HTMLDivElement>(null);
  const marksRef = useRef<SVGGElement>(null);
  const litRef = useRef(0);
  const pageTopRef = useRef(0);
  const [trail, setTrail] = useState<Trail | null>(null);
  const calm = useCalmMotion();

  const { scrollY } = useScroll();
  const target = useMotionValue(0);
  const drawn = useSpring(target, { stiffness: 55, damping: 20, mass: 0.7, restDelta: 0.0002 });

  // Measure the chapters and shape the trail around them, again after a resize.
  useEffect(() => {
    const parent = rootRef.current?.parentElement;
    if (!parent) return;

    const build = () => {
      const box = parent.getBoundingClientRect();
      const boxes = chapters.map(({ id }) => {
        const section = document.getElementById(id)?.getBoundingClientRect();
        return { top: (section?.top ?? box.top) - box.top, height: section?.height ?? 0 };
      });
      pageTopRef.current = box.top + window.scrollY;

      const d = curveThrough(trailStops(box.width, boxes));
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      const length = path.getTotalLength();
      const count = Math.max(2, Math.round(length / SAMPLE_STEP));
      const samples = Array.from({ length: count + 1 }, (_, i) => {
        const { x, y } = path.getPointAtLength((i / count) * length);
        return { x, y };
      });

      litRef.current = 0;
      setTrail({
        width: box.width,
        height: box.height,
        d,
        samples,
        marks: trailMarks(samples, length, box.width >= 700 ? 1 : 0.5),
      });
    };

    const observer = new ResizeObserver(build);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  const follow = (scrolled: number) => {
    if (!trail) return;
    const y = scrolled + window.innerHeight * DRAW_LINE - pageTopRef.current;
    target.set(calm ? 1 : sampleAbove(trail.samples, y) / (trail.samples.length - 1));
    if (calm) drawn.jump(1);
  };

  // Only the marks that the trail has just passed change, not all of them.
  const light = (progress: number) => {
    const nodes = marksRef.current?.children;
    if (!trail || !nodes) return;
    const { marks } = trail;
    while (litRef.current < marks.length && marks[litRef.current].at <= progress) {
      nodes[litRef.current++].classList.add('is-lit');
    }
    while (litRef.current > 0 && marks[litRef.current - 1].at > progress) {
      nodes[--litRef.current].classList.remove('is-lit');
    }
  };

  useMotionValueEvent(scrollY, 'change', follow);
  useMotionValueEvent(drawn, 'change', light);
  useEffect(() => {
    follow(window.scrollY);
    light(drawn.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs for a new trail only
  }, [trail, calm]);

  // The spark at the tip of the trail.
  const tip = (progress: number) => {
    if (!trail) return { x: 0, y: 0 };
    return trail.samples[Math.round(Math.min(1, Math.max(0, progress)) * (trail.samples.length - 1))];
  };
  const x = useTransform(drawn, (progress) => tip(progress).x);
  const y = useTransform(drawn, (progress) => tip(progress).y);
  const tipOpacity = useTransform(drawn, [0, 0.02, 0.96, 1], [0, 1, 1, 0]);

  return (
    <div ref={rootRef} className="stardust" aria-hidden="true">
      {trail && (
        <>
          <svg width={trail.width} height={trail.height} viewBox={`0 0 ${trail.width} ${trail.height}`} fill="none">
            <defs>
              <radialGradient id="stardust-light">
                <stop offset="0" stopColor="var(--stardust)" stopOpacity="0.1" />
                <stop offset="0.5" stopColor="var(--stardust)" stopOpacity="0.04" />
                <stop offset="1" stopColor="var(--stardust)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g ref={marksRef} key={trail.d}>
              {trail.marks.map(({ d, kind, width, opacity }, index) => (
                <path
                  key={index}
                  d={d}
                  className={`stardust-mark stardust-${kind}`}
                  strokeWidth={width}
                  opacity={opacity}
                />
              ))}
            </g>
          </svg>
          {/* The thread is redrawn on every frame, so it has a layer of its own. */}
          <svg className="stardust-thread" width={trail.width} height={trail.height} fill="none">
            <motion.path d={trail.d} style={{ pathLength: drawn }} />
          </svg>
          {!calm && <motion.span className="stardust-tip" style={{ x, y, opacity: tipOpacity }} />}
        </>
      )}
    </div>
  );
}
