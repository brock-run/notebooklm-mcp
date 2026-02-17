interface CacheEntry {
  data: any
  expiry: number
}

export class CacheManager {
  private cache: Map<string, CacheEntry>

  constructor() {
    this.cache = new Map()
  }

  set(key: string, data: any, ttlSeconds: number): void {
    const expiry = Date.now() + (ttlSeconds * 1000)
    this.cache.set(key, { data, expiry })
  }

  get(key: string): any | null {
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    // Check if expired (>= to handle zero TTL)
    if (Date.now() >= entry.expiry) {
      this.cache.delete(key)
      return null
    }

    return entry.data
  }

  invalidate(key: string): void {
    this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }
}
