import { CacheManager } from '../../src/cache/manager'

describe('CacheManager', () => {
  let cache: CacheManager

  beforeEach(() => {
    cache = new CacheManager()
  })

  test('stores and retrieves data', () => {
    const data = { project: 'test', status: 'active' }
    cache.set('key1', data, 60)

    const retrieved = cache.get('key1')
    expect(retrieved).toEqual(data)
  })

  test('returns null for missing key', () => {
    expect(cache.get('nonexistent')).toBeNull()
  })

  test('expires data after TTL', () => {
    jest.useFakeTimers()

    cache.set('key1', { data: 'test' }, 30)

    // Fast-forward 31 seconds
    jest.advanceTimersByTime(31000)

    expect(cache.get('key1')).toBeNull()

    jest.useRealTimers()
  })

  test('returns data before TTL expires', () => {
    jest.useFakeTimers()

    const data = { data: 'test' }
    cache.set('key1', data, 30)

    // Fast-forward 29 seconds (before expiry)
    jest.advanceTimersByTime(29000)

    expect(cache.get('key1')).toEqual(data)

    jest.useRealTimers()
  })

  test('invalidates cache entry', () => {
    cache.set('key1', { data: 'test' }, 60)
    cache.invalidate('key1')

    expect(cache.get('key1')).toBeNull()
  })

  test('clears all cache', () => {
    cache.set('key1', { data: 'test1' }, 60)
    cache.set('key2', { data: 'test2' }, 60)

    cache.clear()

    expect(cache.get('key1')).toBeNull()
    expect(cache.get('key2')).toBeNull()
  })

  test('stores multiple keys independently', () => {
    cache.set('key1', { data: 'test1' }, 60)
    cache.set('key2', { data: 'test2' }, 60)

    expect(cache.get('key1')).toEqual({ data: 'test1' })
    expect(cache.get('key2')).toEqual({ data: 'test2' })
  })

  test('overwrites existing key', () => {
    cache.set('key1', { data: 'old' }, 60)
    cache.set('key1', { data: 'new' }, 60)

    expect(cache.get('key1')).toEqual({ data: 'new' })
  })

  test('handles zero TTL', () => {
    cache.set('key1', { data: 'test' }, 0)

    expect(cache.get('key1')).toBeNull()
  })
})
