/** Browser-memory cache: no credentials, persistent storage, or server permissions. */
export class BrowserCache<T> {
  private entries = new Map<string, { value: T; expiresAt: number }>();
  private pending = new Map<string, Promise<T>>();
  private versions = new Map<string, number>();
  constructor(private ttlMs: number, private now: () => number = Date.now, private limit = 50) {}
  peek(key: string): T | undefined {
    const entry = this.entries.get(key);
    if (!entry) return;
    if (entry.expiresAt <= this.now()) { this.entries.delete(key); return; }
    return entry.value;
  }
  clear(key: string) {
    this.entries.delete(key); this.pending.delete(key);
    this.versions.set(key, (this.versions.get(key) ?? 0) + 1);
  }
  load(key: string, loader: () => Promise<T>, cacheable: (value: T) => boolean = () => true): Promise<T> {
    const cached = this.peek(key);
    if (cached !== undefined) return Promise.resolve(cached);
    const existing = this.pending.get(key);
    if (existing) return existing;
    const version = this.versions.get(key) ?? 0;
    const request = Promise.resolve().then(loader).then(value => {
      if (cacheable(value) && (this.versions.get(key) ?? 0) === version) {
        this.entries.set(key, { value, expiresAt: this.now() + this.ttlMs });
        if (this.entries.size > this.limit) this.entries.delete(this.entries.keys().next().value!);
      }
      return value;
    }).finally(() => { if (this.pending.get(key) === request) this.pending.delete(key); });
    this.pending.set(key, request);
    return request;
  }
}
