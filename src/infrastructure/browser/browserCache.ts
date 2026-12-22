import { ONE_DAY_MS } from '@/config/constants';
import type { CacheStore } from '../cache/cacheStore';
import { MemoryCacheStore } from '../cache/memoryCacheStore';
import { StorageCacheStore } from '../cache/storageCacheStore';

let instance: CacheStore | null = null;

function isStorageAvailable(): boolean {
  try {
    const probe = '__podcaster_probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function getBrowserCache(): CacheStore {
  instance ??= isStorageAvailable()
    ? new StorageCacheStore(window.localStorage, { ttlMs: ONE_DAY_MS })
    : new MemoryCacheStore(ONE_DAY_MS);
  return instance;
}
