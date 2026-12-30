// In-memory rate limits. One API process, so a Map is enough; counts reset on restart.

const buckets = new Map(); // key -> timestamps (ms), oldest first

/**
 * True if `key` may act now: fewer than `max` hits in the last `windowMs`.
 * Records the hit when allowed.
 */
export function allow(key, max, windowMs) {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= max) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}

// Drop idle keys so the map does not grow forever.
setInterval(() => {
  const now = Date.now();
  for (const [k, hits] of buckets) if (!hits.length || now - hits[hits.length - 1] > 3_600_000) buckets.delete(k);
}, 600_000).unref();

/**
 * The visitor's IP. The workers.dev front door (worker/index.js) always sets
 * x-feed-client-ip, so visitors can't fake it; the API is reachable only that way.
 */
export const clientIp = (c) =>
  c.req.header("x-feed-client-ip") || c.req.header("cf-connecting-ip") || c.req.header("x-forwarded-for")?.split(",")[0].trim() || "local";
