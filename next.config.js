const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

// Hardening headers. None of them restrict scripts, styles, images or connections,
// so they don't change how the site renders.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Clickjacking protection: only this site may embed its pages in a frame.
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // CSS goes inside the HTML (~6 KB gzipped) instead of separate files: the first paint no longer waits for an
  // extra round trip, which costs ~0.5s on slow 4G and ~2s on 3G. Production builds only.
  // globalNotFound: src/app/global-not-found.tsx is the 404 page for every unknown URL (the root layout is in [locale]).
  experimental: { inlineCss: true, globalNotFound: true },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.dev.to',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'media2.dev.to',
        pathname: '**',
      },
    ],
  },
};

module.exports = withNextIntl(nextConfig);
