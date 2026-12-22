import type { CacheStore } from './cacheStore';

interface CacheEntry<T> {
  storedAt: number;
  value: T;
}

interface StorageCacheOptions {
  ttlMs: number;
  namespace?: string;
  now?: () => number;
}

export class StorageCacheStore implements CacheStore {
  private readonly ttlMs: number;
  private readonly namespace: string;
  private readonly now: () => number;

  constructor(
    private readonly storage: Storage,
    { ttlMs, namespace = 'podcaster:', now = Date.now }: StorageCacheOptions,
  ) {
    this.ttlMs = ttlMs;
    this.namespace = namespace;
    this.now = now;
  }

  get<T>(key: string): T | null {
    const storageKey = this.namespace + key;
    const raw = this.storage.getItem(storageKey);
    if (raw === null) return null;
    try {
      const entry = JSON.parse(raw) as CacheEntry<T>;
      if (this.now() - entry.storedAt > this.ttlMs) {
        this.storage.removeItem(storageKey);
        return null;
      }
      return entry.value;
    } catch {
      this.storage.removeItem(storageKey);
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    const entry: CacheEntry<T> = { storedAt: this.now(), value };
    try {
      this.storage.setItem(this.namespace + key, JSON.stringify(entry));
    } catch (error) {
      console.warn('[cache] could not persist entry', key, error);
    }
  }
}
