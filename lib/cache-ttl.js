/**
 * Cache TTL values in seconds — shared between API routes and the browser.
 * Used by brand_cache rows (expires_at = fetched_at + TTL)
 * and by the frontend stale-check before hitting the DB.
 */
export const CACHE_TTL = {
  mentions: 6  * 60 * 60,  // 6 hours  — mention feeds update frequently
  geo:      24 * 60 * 60,  // 24 hours — site content changes slowly
  probes:   12 * 60 * 60,  // 12 hours — AI responses are stable over hours
  serp:     12 * 60 * 60,  // 12 hours — SERP shifts daily at most
}

/** Returns the expiry Date for a given result type */
export function expiresAt(type) {
  const ttl = CACHE_TTL[type] || CACHE_TTL.mentions
  return new Date(Date.now() + ttl * 1000)
}

/** Returns true if a fetched_at ISO string is still within TTL */
export function isFresh(fetchedAtIso, type) {
  if (!fetchedAtIso) return false
  const ttl = CACHE_TTL[type] || CACHE_TTL.mentions
  return (Date.now() - new Date(fetchedAtIso).getTime()) < ttl * 1000
}
