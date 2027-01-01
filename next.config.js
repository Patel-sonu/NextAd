// Payload exposes a CommonJS entry for Next's CommonJS config loader.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { withPayload } = require('@payloadcms/next/withPayload')

/** @type {import('next').NextConfig} */
const s3Endpoint = process.env.S3_ENDPOINT
let s3Hostname = null
if (s3Endpoint) {
  try {
    s3Hostname = new URL(s3Endpoint).hostname
  } catch {
    s3Hostname = null
  }
}

const nextConfig = {
  // Always emit <title>, meta description, canonical, robots, OG, and Twitter tags inside <head>
  // instead of streaming them into <body> for crawlers not in Next's default bot list (e.g. Screaming Frog).
  htmlLimitedBots: /.*/,
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ['framer-motion', 'lucide-react'],
  },
  images: {
    minimumCacheTTL: 2592000,
    formats: ['image/avif', 'image/webp'],
    localPatterns: [
      { pathname: '/images/**' },
      { pathname: '/api/media/file/**' },
    ],
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: '**.storage.supabase.co' },
      ...(s3Hostname ? [{ protocol: 'https', hostname: s3Hostname }] : []),
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=86400',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      { source: '/about', destination: '/about-us', permanent: true },
      { source: '/contact', destination: '/contact-us', permanent: true },
      {
        source: '/services/seo',
        destination: '/services/seo-services-indore',
        permanent: true,
      },
      {
        source: '/services/google-ads',
        destination: '/services/google-ads-agency-indore',
        permanent: true,
      },
      {
        source: '/services/meta-ads',
        destination: '/services/meta-ads-agency-indore',
        permanent: true,
      },
      {
        source: '/services/social-media-management',
        destination: '/services/social-media-marketing-indore',
        permanent: true,
      },
      { source: '/privacy', destination: '/privacy-policy', permanent: true },
      { source: '/terms', destination: '/terms-and-conditions', permanent: true },
      {
        source: '/images/blog-ads.jpg',
        destination: '/images/blog-ads.webp',
        permanent: true,
      },
      {
        source: '/images/blog-seo.jpg',
        destination: '/images/blog-seo.webp',
        permanent: true,
      },
      {
        source: '/images/blog-strategy.jpg',
        destination: '/images/blog-strategy.webp',
        permanent: true,
      },
      {
        source: '/images/founder-portrait.jpg',
        destination: '/images/founder-portrait.webp',
        permanent: true,
      },
    ]
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

module.exports = withPayload(nextConfig)