import { beforeEach, describe, expect, it, mock } from 'bun:test';
import type { Podcast, PodcastDetail } from '@/core/podcast/podcast';
import type { PodcastRepository } from '@/core/podcast/podcastRepository';
import { MemoryStorage } from '../../../test/support/memoryStorage';
import { CachedPodcastRepository } from './cachedPodcastRepository';
import { StorageCacheStore } from './storageCacheStore';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const podcast: Podcast = {
  id: '1',
  title: 'Song Exploder',
  author: 'Hrishikesh Hirway',
  imageUrl: 'https://img.test/1.png',
  summary: 'Musicians take apart their songs.',
};
const detail: PodcastDetail = { podcast, episodeCount: 1, episodes: [] };

describe('CachedPodcastRepository', () => {
  let now: number;
  let inner: { getTopPodcasts: ReturnType<typeof mock>; getPodcastDetail: ReturnType<typeof mock> };
  let repository: CachedPodcastRepository;

  beforeEach(() => {
    now = Date.UTC(2026, 0, 1);
    inner = {
      getTopPodcasts: mock(async () => [podcast]),
      getPodcastDetail: mock(async (id: string) => (id === '1' ? detail : null)),
    };
    const cache = new StorageCacheStore(new MemoryStorage(), {
      ttlMs: ONE_DAY_MS,
      now: () => now,
    });
    repository = new CachedPodcastRepository(inner as unknown as PodcastRepository, cache);
  });

  it('fetches the top podcasts only once within a day', async () => {
    expect(await repository.getTopPodcasts()).toEqual([podcast]);
    now += ONE_DAY_MS - 1;
    expect(await repository.getTopPodcasts()).toEqual([podcast]);

    expect(inner.getTopPodcasts).toHaveBeenCalledTimes(1);
  });

  it('fetches the top podcasts again when more than a day has passed', async () => {
    await repository.getTopPodcasts();
    now += ONE_DAY_MS + 1;
    await repository.getTopPodcasts();

    expect(inner.getTopPodcasts).toHaveBeenCalledTimes(2);
  });

  it('caches each podcast detail by id', async () => {
    await repository.getPodcastDetail('1');
    await repository.getPodcastDetail('1');

    expect(inner.getPodcastDetail).toHaveBeenCalledTimes(1);
  });

  it('does not cache "not found" results', async () => {
    expect(await repository.getPodcastDetail('2')).toBeNull();
    await repository.getPodcastDetail('2');

    expect(inner.getPodcastDetail).toHaveBeenCalledTimes(2);
  });

  it('does not cache failures, so the next call retries', async () => {
    inner.getTopPodcasts.mockImplementationOnce(async () => {
      throw new Error('network down');
    });

    expect(repository.getTopPodcasts()).rejects.toThrow('network down');
    expect(await repository.getTopPodcasts()).toEqual([podcast]);
    expect(inner.getTopPodcasts).toHaveBeenCalledTimes(2);
  });
});
