import { beforeEach, describe, expect, it } from 'bun:test';
import { MemoryStorage } from '../../../test/support/memoryStorage';
import { StorageCacheStore } from './storageCacheStore';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

describe('StorageCacheStore', () => {
  let storage: MemoryStorage;
  let now: number;
  let cache: StorageCacheStore;

  beforeEach(() => {
    storage = new MemoryStorage();
    now = Date.UTC(2026, 0, 1);
    cache = new StorageCacheStore(storage, { ttlMs: ONE_DAY_MS, now: () => now });
  });

  it('returns null for unknown keys', () => {
    expect(cache.get('missing')).toBeNull();
  });

  it('stores values under a namespaced key with the time they were stored', () => {
    cache.set('top-podcasts', [{ id: '1' }]);

    expect(JSON.parse(storage.getItem('podcaster:top-podcasts') ?? '')).toEqual({
      storedAt: now,
      value: [{ id: '1' }],
    });
    expect(cache.get('top-podcasts')).toEqual([{ id: '1' }]);
  });

  it('serves the value while it is not older than one day', () => {
    cache.set('key', 'value');
    now += ONE_DAY_MS;

    expect(cache.get('key')).toBe('value');
  });

  it('expires (and deletes) the value after one day', () => {
    cache.set('key', 'value');
    now += ONE_DAY_MS + 1;

    expect(cache.get('key')).toBeNull();
    expect(storage.getItem('podcaster:key')).toBeNull();
  });

  it('drops corrupted entries instead of throwing', () => {
    storage.setItem('podcaster:key', '{not json');

    expect(cache.get('key')).toBeNull();
    expect(storage.length).toBe(0);
  });
});
