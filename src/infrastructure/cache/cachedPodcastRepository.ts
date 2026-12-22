import type { Podcast, PodcastDetail } from '@/core/podcast/podcast';
import type { PodcastRepository } from '@/core/podcast/podcastRepository';
import { podcastCacheKeys, type CacheStore } from './cacheStore';

export class CachedPodcastRepository implements PodcastRepository {
  constructor(
    private readonly inner: PodcastRepository,
    private readonly cache: CacheStore,
  ) {}

  async getTopPodcasts(): Promise<Podcast[]> {
    const key = podcastCacheKeys.topPodcasts;
    const cached = this.cache.get<Podcast[]>(key);
    if (cached) return cached;
    const podcasts = await this.inner.getTopPodcasts();
    this.cache.set(key, podcasts);
    return podcasts;
  }

  async getPodcastDetail(podcastId: string): Promise<PodcastDetail | null> {
    const key = podcastCacheKeys.podcastDetail(podcastId);
    const cached = this.cache.get<PodcastDetail>(key);
    if (cached) return cached;
    const detail = await this.inner.getPodcastDetail(podcastId);
    if (detail) this.cache.set(key, detail);
    return detail;
  }
}
