type CacheEntry<T> = { value: T; expiresAt: number }

const store = new Map<string, CacheEntry<any>>()

export function getCache<T = any>(key: string): T | null {
  const e = store.get(key)
  if (!e) return null
  if (Date.now() > e.expiresAt) {
    store.delete(key)
    return null
  }
  return e.value as T
}

export function setCache<T = any>(key: string, value: T, ttlMs = 20000) {
  const expiresAt = Date.now() + ttlMs
  store.set(key, { value, expiresAt })
}

export function clearCache(key?: string) {
  if (!key) return store.clear()
  store.delete(key)
}

const ContextCache = { getCache, setCache, clearCache }
export default ContextCache
