/* ------------------------------------------------------------------
   ARTWORK OF THE LANDING PAGE — THIS IS THE FILE TO EDIT TO SWAP IT

   Put the new files in a folder inside `public/landing/` and set ART_FOLDER.
   Every picture has a `dark` and a `light` file.

   - Allowed files: transparent .webp, .png, .svg, .gif, .avif, and .webm or
     .mp4 for moving art.
   - One finished file per theme is enough: give `layers` a single entry.
     Several layers of the same size add depth when the pointer moves.
   - `width` and `height` hold the place of the picture while it loads. Set
     them to the size of the new file.
   - `glows` are soft lights that breathe, placed in percent of the picture.
     Move them to the bright spots of the new art, or leave the list empty.
   ------------------------------------------------------------------ */

export type StoryName = 'hero' | 'tales' | 'charm' | 'raw';

export interface StoryLayer {
  dark: string;
  light: string;
  /** How far the layer stands out, in pixels. 0 is the back. */
  depth?: number;
  /** Adds a small drift of its own. `a` and `b` move at different times. */
  drift?: 'a' | 'b';
}

export interface StoryGlow {
  /** Centre and width, in percent of the picture. */
  x: number;
  y: number;
  size: number;
  /** Seconds to wait, so that the lights do not breathe together. */
  delay?: number;
}

export interface StoryArt {
  width: number;
  height: number;
  layers: StoryLayer[];
  glows: StoryGlow[];
}

/** The set in use. */
const ART_FOLDER = '/landing/v2';

const layer = (file: string, options: Pick<StoryLayer, 'depth' | 'drift'> = {}): StoryLayer => ({
  dark: `${ART_FOLDER}/${file}-dark.webp`,
  light: `${ART_FOLDER}/${file}-light.webp`,
  ...options,
});

export const storyAssets: Record<StoryName, StoryArt> = {
  // The moon reading to the little stars.
  hero: {
    width: 1314,
    height: 818,
    layers: [
      layer('hero-base'),
      layer('hero-moon', { depth: 34 }),
      layer('hero-stars-a', { depth: 56, drift: 'a' }),
      layer('hero-stars-b', { depth: 56, drift: 'b' }),
    ],
    glows: [
      { x: 41, y: 49, size: 34 },
      { x: 76, y: 56, size: 38, delay: 1.6 },
      { x: 61, y: 81, size: 20, delay: 3 },
      { x: 21, y: 17, size: 9, delay: 0.8 },
    ],
  },
  // The open book with the castle and the ship.
  tales: {
    width: 1026,
    height: 626,
    layers: [layer('tales-base'), layer('tales-book', { depth: 40 })],
    glows: [
      { x: 54, y: 62, size: 44 },
      { x: 38, y: 40, size: 24, delay: 1.8 },
      { x: 66, y: 20, size: 22, delay: 3.2 },
    ],
  },
  // The constellation heart with the rose and the lanterns.
  charm: {
    width: 1022,
    height: 610,
    layers: [
      layer('charm-base'),
      layer('charm-heart', { depth: 34 }),
      layer('charm-lanterns', { depth: 58, drift: 'a' }),
    ],
    glows: [
      { x: 50, y: 45, size: 36 },
      { x: 19, y: 78, size: 20, delay: 1.2 },
      { x: 80, y: 21, size: 17, delay: 2.4 },
      { x: 88, y: 37, size: 13, delay: 3.4 },
      { x: 14, y: 32, size: 12, delay: 0.6 },
    ],
  },
  // The quill writing stardust over the sleeping stars.
  raw: {
    width: 1010,
    height: 588,
    layers: [
      layer('raw-base'),
      layer('raw-quill', { depth: 52 }),
      layer('raw-stars', { depth: 30, drift: 'b' }),
    ],
    glows: [
      { x: 37, y: 74, size: 22 },
      { x: 18, y: 70, size: 24, delay: 1.5 },
      { x: 76, y: 62, size: 28, delay: 2.8 },
    ],
  },
};
