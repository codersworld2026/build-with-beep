import type { NextConfig } from 'next';
import os from 'node:os';

const isDev = process.env.NODE_ENV === 'development';

/** This computer's address on the home network, so the site can be tried on a phone while it is being built. */
const homeNetwork = () =>
  Object.values(os.networkInterfaces())
    .flatMap((list) => list ?? [])
    .filter((address) => address.family === 'IPv4' && !address.internal)
    .map((address) => address.address);

/* The one page that may show another company's form, for grown-ups who want to donate. */
const FORMS = 'https://ko-fi.com https://buymeacoffee.com https://www.buymeacoffee.com';

/* The page may only load things from this site, so a child's words can't be sent anywhere else. */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  /* The practice database loads its own files from disk, so it must not be bundled. */
  serverExternalPackages: ['@electric-sql/pglite'],
  /* The live site uses Supabase. The practice database, and any children's progress in it, never leaves this computer. */
  outputFileTracingExcludes: { '/**': ['./.data/**/*', './node_modules/@electric-sql/pglite/**/*'] },
  /* When the internet drops, pages stay on screen and carry on by themselves once it is back. */
  experimental: { useOffline: true },
  ...(isDev && { allowedDevOrigins: homeNetwork() }),
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      { source: '/donate', headers: [{ key: 'Content-Security-Policy', value: `${contentSecurityPolicy}; frame-src ${FORMS}` }] },
    ];
  },
};

export default nextConfig;
