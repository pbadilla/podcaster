export const publicEnv = {
  corsProxyUrl: process.env.NEXT_PUBLIC_CORS_PROXY_URL || 'https://api.allorigins.win/raw?url=',
} as const;
