import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  // Do not put server secrets in `env`: Next inlines them at build time, and a
  // value missing at build turns into `undefined` at runtime. MONGODB_URI and
  // JWT_SECRET are read from process.env on the server only.
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'https://tales-for-nights.vercel.app',
  },
  // Nodemailer opens raw SMTP sockets, so keep it out of the server bundle.
  serverExternalPackages: ['nodemailer'],
  // Hosts that may load dev resources (HMR, lazy chunks) while developing.
  allowedDevOrigins: ['localhost', '127.0.0.1', '192.168.1.37'],
};

export default nextConfig;
