import './globals.css';
import { ReduxProvider } from './store/StoreProvider';
import AuthProvider from './components/auth/AuthProvider';
import type { Metadata, Viewport } from 'next';
import Navbar from './components/common/Navbar';
import Footer from './components/ui/Footer';
import { Suspense } from 'react';
import { PageSkeleton } from './components/ui/Loader';
import dynamic from 'next/dynamic';
import { ThemeProvider } from './context/ThemeContext';
import EmotionRegistry from './context/EmotionRegistry';
import { MuiThemeBridge } from './context/MuiThemeBridge';
import { SpeedInsights } from "@vercel/speed-insights/next"
import TanstackProvider from './context/TanstackProvider';
import { ConfirmProvider } from './context/ConfirmProvider';
import { SHARE_IMAGE, SITE_NAME, SITE_URL } from './lib/seo';

const NavTags = dynamic(() => import('@/app/components/common/Navtags/NavTags'));

import { Outfit, Instrument_Serif } from 'next/font/google';

const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-outfit',
});

const displaySerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-display-serif',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  // The bar of a phone browser gets the colour of the page (`--paper`).
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f1e9' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0d0b' },
  ],
};

// No canonical address here: every page would inherit it and name the home page as
// its original. Public pages set their own with `pageMetadata` (`app/lib/seo.ts`).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Tales For Nights 💤 - Stories of Love, Loss & Heartache',
    template: '%s | Tales For Nights',
  },
  description: 'Dive into the world of tales which make you cry before bed. Stories of love, loss, and the pain that never really fades. I walk, I weep, I write.',
  keywords: ['stories', 'tales', 'poetry', 'creative writing', 'emotional stories', 'romantic tales', 'short stories'],
  authors: [{ name: 'Tales For Nights' }],
  creator: 'Tales For Nights',
  publisher: 'Tales For Nights',
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: SITE_NAME,
    title: 'Tales For Nights 💤 - Stories of Love, Loss & Heartache',
    description: 'Dive into the world of tales which make you cry before bed. Stories of love, loss, and the pain that never really fades.',
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tales For Nights 💤 - Stories of Love, Loss & Heartache',
    description: 'Dive into the world of tales which make you cry before bed.',
    images: [SHARE_IMAGE],
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    // `black-translucent` would put the page under the clock of an iPhone once installed.
    'apple-mobile-web-app-status-bar-style': 'default',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Set the saved theme before first paint so the shell does not flash light. */}
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
      </head>
      <body className={`${outfit.variable} ${displaySerif.variable} min-h-svh bg-paper font-sans text-ink antialiased transition-colors duration-300`}>
        <EmotionRegistry>
          <Suspense fallback={<PageSkeleton className="mx-auto w-full max-w-6xl px-4 pt-24 sm:px-6 sm:pt-28" />}>
            <ReduxProvider>
              <TanstackProvider>
                <ThemeProvider>
                  <MuiThemeBridge>
                    <AuthProvider>
                      <ConfirmProvider>
                        <div className="flex min-h-svh flex-col">
                          <a
                            href="#content"
                            className="btn-primary sr-only rounded-lg px-4 py-2 text-sm focus:not-sr-only focus:fixed! focus:left-4 focus:top-4 focus:z-[60] focus:px-4! focus:py-2!"
                          >
                            Skip to the page
                          </a>
                          <Navbar />
                          <main id="content" tabIndex={-1} className="outline-none! mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
                            <NavTags />
                            {children}
                          </main>
                          <Footer />
                        </div>
                      </ConfirmProvider>
                    </AuthProvider>
                  </MuiThemeBridge>
                </ThemeProvider>
              </TanstackProvider>
            </ReduxProvider>
          </Suspense>
        </EmotionRegistry>
        <SpeedInsights />
      </body>
    </html>
  );
}
