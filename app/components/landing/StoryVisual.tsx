'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import Image from 'next/image';
import { motion, useSpring } from 'framer-motion';
import { storyAssets, type StoryLayer, type StoryName } from './storyAssets';
import { useCalmMotion } from './useCalmMotion';

const MAX_TILT = 4;
const PERSPECTIVE = 900;
const SPRING = { stiffness: 90, damping: 18, mass: 0.6 };

const isVideo = (src: string) => /\.(webm|mp4)$/i.test(src);
const isOptimizable = (src: string) => /\.(webp|png|jpe?g|avif)$/i.test(src);

interface StoryVisualProps {
  name: StoryName;
  /** What the picture shows, for readers who cannot see it. */
  alt: string;
  /** Loads the picture at once. Use it only for the top of the page. */
  isFirst?: boolean;
  className?: string;
}

interface ArtFileProps {
  src: string;
  theme: 'dark' | 'light';
  isFirst: boolean;
  calm: boolean;
}

function ArtFile({ src, theme, isFirst, calm }: ArtFileProps) {
  if (isVideo(src)) {
    return (
      <video
        key={calm ? 'still' : 'moving'}
        className="story-art"
        data-theme={theme}
        src={src}
        autoPlay={!calm}
        loop
        muted
        playsInline
        preload="metadata"
      />
    );
  }
  return (
    <Image
      className="story-art"
      data-theme={theme}
      src={src}
      alt=""
      fill
      sizes="(max-width: 767px) 92vw, 600px"
      // Further down, "lazy" also keeps the hidden picture of the other theme from
      // loading. At the top the server does not know the theme, so both load.
      loading={isFirst ? 'eager' : 'lazy'}
      fetchPriority={isFirst ? 'high' : 'auto'}
      unoptimized={!isOptimizable(src)}
      draggable={false}
    />
  );
}

// Scaled back by the amount the perspective enlarges it, so layers line up at rest.
const layerTransform = ({ depth = 0 }: StoryLayer) =>
  depth ? `translateZ(${depth}px) scale(${1 - depth / PERSPECTIVE})` : undefined;

/**
 * One picture of the landing page. It floats, leans towards the pointer and
 * follows the theme. The files and lights come from `storyAssets.ts`.
 */
export default function StoryVisual({ name, alt, isFirst = false, className = '' }: StoryVisualProps) {
  const { width, height, layers, glows } = storyAssets[name];
  const calm = useCalmMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);

  // Once the page is quiet, fetch the art of the other theme, so that the theme
  // button does not leave an empty place while it loads.
  useEffect(() => {
    const load = () =>
      rootRef.current
        ?.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')
        .forEach((image) => {
          if (getComputedStyle(image).display === 'none') image.loading = 'eager';
        });
    const timer = window.setTimeout(load, 4000);
    return () => window.clearTimeout(timer);
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (calm || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - 0.5) * 2 * MAX_TILT);
    rotateX.set((0.5 - (event.clientY - box.top) / box.height) * 2 * MAX_TILT);
  };

  const handlePointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={alt}
      className={`story-visual ${className}`}
      data-story={name}
      style={{ aspectRatio: `${width} / ${height}`, perspective: PERSPECTIVE }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div className="story-stage" style={{ rotateX, rotateY }}>
        <div className="story-stage story-float">
          {glows.map(({ x, y, size, delay = 0 }) => (
            <span
              key={`${x}-${y}`}
              className="story-glow"
              style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, animationDelay: `${-delay}s` }}
            />
          ))}
          {layers.map((layer) => (
            <div key={layer.dark} className="story-layer" style={{ transform: layerTransform(layer) }}>
              <div className="story-layer" data-drift={layer.drift}>
                <ArtFile src={layer.dark} theme="dark" isFirst={isFirst} calm={calm} />
                <ArtFile src={layer.light} theme="light" isFirst={isFirst} calm={calm} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
