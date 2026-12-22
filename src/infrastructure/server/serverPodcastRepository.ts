import 'server-only';
import { serverEnv } from '@/config/serverEnv';
import { FetchHttpClient } from '../http/fetchHttpClient';
import { ItunesPodcastRepository } from '../itunes/itunesPodcastRepository';
import { xssHtmlSanitizer } from '../sanitizer/xssHtmlSanitizer';

export const serverPodcastRepository = new ItunesPodcastRepository({
  http: new FetchHttpClient(),
  sanitizer: xssHtmlSanitizer,
  baseUrl: serverEnv.itunesApiUrl,
});
