import type { Podcast, PodcastDetail } from '@/core/podcast/podcast';
import { podcastCacheKeys } from '../cache/cacheStore';
import { getBrowserCache } from './browserCache';
import { loadBrowserRepository } from './loadBrowserRepository';

export interface PodcastBrowserStore {
  rememberTopPodcasts(podcasts: Podcast[]): void;
  rememberPodcastDetail(detail: PodcastDetail): void;
  getTopPodcasts(): Promise<Podcast[]>;
  getPodcastDetail(podcastId: string): Promise<PodcastDetail | null>;
}

function remember<T>(key: string, value: T): void {
  const cache = getBrowserCache();
  if (cache.get<T>(key) === null) cache.set(key, value);
}

export const podcastBrowserStore: PodcastBrowserStore = {
  rememberTopPodcasts: (podcasts) => remember(podcastCacheKeys.topPodcasts, podcasts),
  rememberPodcastDetail: (detail) =>
    remember(podcastCacheKeys.podcastDetail(detail.podcast.id), detail),
  getTopPodcasts: async () => (await loadBrowserRepository()).getTopPodcasts(),
  getPodcastDetail: async (podcastId) =>
    (await loadBrowserRepository()).getPodcastDetail(podcastId),
};
