'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { motion } from 'framer-motion';
import { useHydrated } from '@/app/hooks/useHydrated';
import { contentEnter } from '@/app/utils/motion';

const AudioPlayer = dynamic(() => import('./AudioPlayer/AudioPlayer'), { ssr: false });

interface HeaderTitleProps {
  title: string;
  subTitle: string;
  showAudioPlayer?: boolean;
  actions?: React.ReactNode;
}

const HeaderTitle = ({ title, subTitle, showAudioPlayer = true, actions }: HeaderTitleProps) => {
  const hydrated = useHydrated();

  return (
    <motion.div
      // On a first visit the title shows before the scripts load.
      variants={contentEnter}
      initial={hydrated && 'hidden'}
      animate="shown"
      className="mb-8 flex flex-col gap-6 border-b border-line pb-7 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:gap-8"
    >
      <div className="flex flex-col">
        <h1 className="font-display text-4xl leading-[1.05] text-ink sm:text-6xl">
          {title}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          {subTitle}
        </p>
      </div>
      {(actions || showAudioPlayer) && (
        // The player comes later than the page. On phones it is a row of its own, so keep its height free.
        <div className={`shrink-0 flex items-center gap-3 ${showAudioPlayer ? 'min-h-11 sm:min-h-0' : ''}`}>
          {actions}
          {showAudioPlayer && <AudioPlayer source={"/theme.mp3"} />}
        </div>
      )}
    </motion.div>
  );
};

export default HeaderTitle;
