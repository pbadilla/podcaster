import 'server-only';
import { ITUNES_PUBLIC_URL } from './constants';

export const serverEnv = {
  itunesApiUrl: process.env.ITUNES_API_URL || ITUNES_PUBLIC_URL,
} as const;
