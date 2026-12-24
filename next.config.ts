import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Next.js puts its own small scripts and MUI its styles inside the page, so
// inline code has to stay allowed. A nonce would remove that, but then no page
// could be made ahead of time. cdnjs has the flags of the phone field.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdnjs.cloudflare.com",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  /* config options here */
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/api/:path*",
        headers: [
          // Answers depend on who asks, so no cache may keep them.
          { key: "Cache-Control", value: "private, no-store" },
          // Google may read them to draw a page, but not list them as results.
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
  reactStrictMode: true,
  // Do not put server secrets in `env`: Next inlines them at build time, and a
  // value missing at build turns into `undefined` at runtime. MONGODB_URI and
  // JWT_SECRET are read from process.env on the server only.
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'https://tales-for-nights.vercel.app',
  },
  // Nodemailer opens raw SMTP sockets, so keep it out of the server bundle.
  serverExternalPackages: ['nodemailer'],
  // Dev only. With this on, a running `next dev` can keep an old copy of a shared
  // server file, such as app/lib/jwt.ts, after an edit. The pages then talk to
  // API code that is out of date.
  experimental: { turbopackServerFastRefresh: false },
  // Hosts that may load dev resources (HMR, lazy chunks) while developing.
  allowedDevOrigins: ['localhost', '127.0.0.1', '192.168.1.42'],
};

export default nextConfig;
