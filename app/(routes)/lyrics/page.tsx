import { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = {
  title: 'Lyrics - Original Poetry & Song Verses',
  description: 'Explore original lyrics and poetic verses. Coming soon — a new dimension of Tales For Nights.',
  robots: {
    index: false,
    follow: false,
  },
};

const LyricsPage = () => {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <h1 className="font-sans! text-sm uppercase tracking-[0.18em]! text-muted">
        Lyrics are being written
      </h1>
    </div>
  )
}

export default LyricsPage
