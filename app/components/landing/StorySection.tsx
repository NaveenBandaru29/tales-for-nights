'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion, useScroll, useSpring, useTransform, type Variants } from 'framer-motion';
import useMediaQuery from '@mui/material/useMediaQuery';
import StoryVisual from './StoryVisual';
import type { StoryName } from './storyAssets';
import { useCalmMotion } from './useCalmMotion';
import { EASE_SMOOTH_OUT } from '@/app/utils/motion';

const PARALLAX = 24;
const PARALLAX_PHONE = 8;

const card: Variants = {
  hidden: { opacity: 0, y: 22 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: EASE_SMOOTH_OUT, delay: 0.12, delayChildren: 0.2, staggerChildren: 0.08 },
  },
};

const line: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE_SMOOTH_OUT } },
};

interface StorySectionProps {
  id: StoryName;
  href: string;
  title: string;
  description: string;
  visualAlt: string;
  /** Side of the picture on wide screens. On phones it is always on top. */
  visualSide: 'left' | 'right';
}

/** One chapter: a picture on one side, its card on the other. */
export default function StorySection({ id, href, title, description, visualAlt, visualSide }: StorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const calm = useCalmMotion();
  const isPhone = useMediaQuery('(max-width: 767px)');
  const isLeft = visualSide === 'left';

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.6 });
  const distance = calm ? 0 : isPhone ? PARALLAX_PHONE : PARALLAX;
  const y = useTransform(smoothProgress, (progress) => (0.5 - progress) * 2 * distance);

  return (
    <section
      ref={sectionRef}
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className="story-section grid items-center gap-8 border-t border-line py-14 outline-none! md:grid-cols-2 md:gap-10 md:py-24 lg:gap-14"
    >
      <motion.div style={{ y }} className={isLeft ? undefined : 'md:order-2'}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, x: isLeft ? -24 : 24, y: 36 }}
          whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1, ease: EASE_SMOOTH_OUT }}
        >
          <StoryVisual name={id} alt={visualAlt} className="mx-auto max-w-[31rem]" />
        </motion.div>
      </motion.div>

      <motion.div variants={card} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.25 }}>
        <Link href={href} className="story-card group">
          <motion.h2 id={`${id}-title`} variants={line} className="font-display text-4xl text-ink md:text-[2.6rem] md:leading-tight">
            {title}
          </motion.h2>
          <motion.p variants={line} className="mt-2 text-base leading-relaxed text-muted">
            {description}
          </motion.p>
          <motion.span variants={line} className="mt-6 flex items-center gap-2 text-sm font-medium uppercase tracking-[0.08em] text-brass">
            Open
            <ArrowRight size={16} aria-hidden="true" className="story-card-arrow" />
          </motion.span>
        </Link>
      </motion.div>
    </section>
  );
}
