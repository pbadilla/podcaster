import type { NextConfig } from 'next';

const ONE_DAY_IN_SECONDS = 60 * 60 * 24;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactStrictMode: true,
  poweredByHeader: false,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  cacheLife: {
    podcasts: {
      stale: 60 * 5,
      revalidate: ONE_DAY_IN_SECONDS,
      expire: ONE_DAY_IN_SECONDS * 7,
    },
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.mzstatic.com' }],
    minimumCacheTTL: ONE_DAY_IN_SECONDS,
  },
};

export default nextConfig;
