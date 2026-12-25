import type { MetadataRoute } from 'next';
import { SITE_NAME } from './lib/seo';

/** The light `--paper` of `globals.css`. A manifest holds one colour, not one per theme. */
const PAPER = '#f4f1e9';

/** Lets people install the site like an app. Next.js links it from every page. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: SITE_NAME,
    // The label under the icon: a phone cuts anything much longer than 12 letters.
    short_name: 'TFN',
    description: 'Stories of love, loss, and the pain that never really fades.',
    lang: 'en',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: PAPER,
    theme_color: PAPER,
    icons: [
      { src: '/app-icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/app-icon-512.png', sizes: '512x512', type: 'image/png' },
      // Android cuts this one to the shape of its icons, so the logo is smaller.
      { src: '/app-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
