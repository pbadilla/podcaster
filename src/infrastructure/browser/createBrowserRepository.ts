import { ITUNES_PUBLIC_URL } from '@/config/constants';
import { publicEnv } from '@/config/publicEnv';
import type { PodcastRepository } from '@/core/podcast/podcastRepository';
import { CachedPodcastRepository } from '../cache/cachedPodcastRepository';
import { CorsProxyHttpClient } from '../http/corsProxyHttpClient';
import { FetchHttpClient } from '../http/fetchHttpClient';
import { ItunesPodcastRepository } from '../itunes/itunesPodcastRepository';
import { xssHtmlSanitizer } from '../sanitizer/xssHtmlSanitizer';
import { getBrowserCache } from './browserCache';

export function createBrowserRepository(): PodcastRepository {
  const itunes = new ItunesPodcastRepository({
    http: new CorsProxyHttpClient(new FetchHttpClient(), publicEnv.corsProxyUrl),
    sanitizer: xssHtmlSanitizer,
    baseUrl: ITUNES_PUBLIC_URL,
  });
  return new CachedPodcastRepository(itunes, getBrowserCache());
}
