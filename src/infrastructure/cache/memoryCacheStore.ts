import type { CacheStore } from './cacheStore';

export class MemoryCacheStore implements CacheStore {
  private readonly entries = new Map<string, { storedAt: number; value: unknown }>();

  constructor(
    private readonly ttlMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  get<T>(key: string): T | null {
    const entry = this.entries.get(key);
    if (!entry) return null;
    if (this.now() - entry.storedAt > this.ttlMs) {
      this.entries.delete(key);
      return null;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T): void {
    this.entries.set(key, { storedAt: this.now(), value });
  }
}
