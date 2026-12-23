'use client'
import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause } from "lucide-react";
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import IconSwap from '@/app/components/ui/IconSwap';
import Button from '@/app/components/ui/Button';

interface AudioPlayerProps {
  source: string;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ source }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // The theme file is heavy, so it is created on the first press. Creating it on
  // mount downloaded the whole file for every reader, and browsers block the
  // autoplay anyway.
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, [source]);

  const togglePlayPause = async () => {
    if (!audioRef.current) {
      const audio = new Audio(source);
      audio.loop = true;
      audio.addEventListener('play', () => setIsPlaying(true));
      audio.addEventListener('pause', () => setIsPlaying(false));
      audioRef.current = audio;
    }

    const audio = audioRef.current;

    if (isPlaying) {
      audio.pause();
      return;
    }

    try {
      await audio.play();
    } catch {
      // The browser refused to play, for example before any user gesture.
      setIsPlaying(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <CustomTooltip title={isPlaying ? 'Pause theme music' : 'Play theme music'}>
        <Button
          type="button"
          onClick={togglePlayPause}
          aria-label={isPlaying ? 'Pause theme music' : 'Play theme music'}
          variant="secondary"
          size="sm"
          className="h-10"
        >
          <IconSwap showSecond={isPlaying} first={<Play size={18} />} second={<Pause size={18} />} />
          <span className="uppercase tracking-[0.14em]">Theme</span>
        </Button>
      </CustomTooltip>
    </div>
  );
};

export default AudioPlayer;
