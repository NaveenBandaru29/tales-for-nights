'use client'
import React, { useState, useRef, useEffect } from 'react';
import { PlayArrowRounded, PauseRounded } from "@mui/icons-material";
import CustomTooltip from '@/app/components/ui/CustomTooltip';
import Button from '@/app/components/ui/Button';

interface AudioPlayerProps {
  source: string;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ source }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(source);
      audioRef.current.loop = true;

      audioRef.current.play().catch(() => { });
    }

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audioRef.current.addEventListener('play', handlePlay);
    audioRef.current.addEventListener('pause', handlePause);

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('play', handlePlay);
        audioRef.current.removeEventListener('pause', handlePause);
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [source]);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.muted = false;
        audioRef.current.play().catch(error => {
          console.log('User interaction required to play audio:', error);
          setIsPlaying(false);
        });
      }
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
          {isPlaying ? (
            <PauseRounded sx={{ fontSize: 18 }} />
          ) : (
            <PlayArrowRounded sx={{ fontSize: 18 }} />
          )}
          <span className="uppercase tracking-[0.14em]">Theme</span>
        </Button>
      </CustomTooltip>
    </div>
  );
};

export default AudioPlayer;
