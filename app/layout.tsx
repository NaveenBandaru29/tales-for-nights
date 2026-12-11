import './globals.css';
import { ReduxProvider } from './store/StoreProvider';
import AuthProvider from './components/auth/AuthProvider';
import type { Metadata, Viewport } from 'next';
import Navbar from './components/common/Navbar';
import Footer from './components/ui/Footer';
import { Suspense } from 'react';
import { LazyLoader } from './components/ui/Loader';
import dynamic from 'next/dynamic';
import { ThemeProvider } from './context/ThemeContext';
import { MuiThemeBridge } from './context/MuiThemeBridge';
import { SpeedInsights } from "@vercel/speed-insights/next"
import TanstackProvider from './context/TanstackProvider';
import { ConfirmProvider } from './context/ConfirmProvider';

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

// Get the canonical domain from environment or default to production domain
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://tales-for-nights.vercel.app';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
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
    url: siteUrl,
    siteName: 'Tales For Nights',
    title: 'Tales For Nights 💤 - Stories of Love, Loss & Heartache',
    description: 'Dive into the world of tales which make you cry before bed. Stories of love, loss, and the pain that never really fades.',
    images: [
      {
        url: '/TFN_LOGO.png',
        width: 1200,
        height: 630,
        alt: 'Tales For Nights - Stories of Love, Loss & Heartache',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@talesforhightsnight',
    title: 'Tales For Nights 💤 - Stories of Love, Loss & Heartache',
    description: 'Dive into the world of tales which make you cry before bed.',
    images: ['/TFN_LOGO.png'],
  },
  alternates: {
    canonical: siteUrl,
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Set the saved theme before first paint so the shell does not flash light. */}
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
      </head>
      <body className={`${outfit.variable} ${displaySerif.variable} min-h-screen bg-paper font-sans text-ink antialiased transition-colors duration-300`}>
        <Suspense fallback={<LazyLoader />}>
          <ReduxProvider>
            <TanstackProvider>
              <ThemeProvider>
                <MuiThemeBridge>
                  <AuthProvider>
                    <ConfirmProvider>
                      <div className="flex min-h-screen flex-col">
                        <Navbar />
                        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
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
        <SpeedInsights />
      </body>
    </html>
  );
}
