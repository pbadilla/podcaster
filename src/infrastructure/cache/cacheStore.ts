export interface CacheStore {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
}

export const podcastCacheKeys = {
  topPodcasts: 'top-podcasts',
  podcastDetail: (podcastId: string) => `podcast-detail:${podcastId}`,
} as const;
