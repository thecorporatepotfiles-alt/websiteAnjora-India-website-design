/**
 * A small in-memory sliding-window rate limiter, keyed by client IP.
 *
 * Memory only: it resets when the server restarts and is per process. That is
 * enough to blunt casual abuse of one Node server. Behind several instances
 * or on serverless, put a shared limiter (e.g. at the CDN/WAF) in front.
 */

export interface RateLimitResult {
  limited: boolean;
  /** Seconds until the oldest hit leaves the window (only when limited). */
  retryAfter: number;
}

interface Options {
  /** Allowed hits per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
  /** Safety valve: never track more keys than this. */
  maxKeys?: number;
}

export function createRateLimiter({ limit, windowMs, maxKeys = 10_000 }: Options) {
  const hits = new Map<string, number[]>();
  let lastSweep = Date.now();

  /** Drop expired timestamps and empty keys — at most once per window. */
  function sweep(now: number, force = false) {
    if (!force && now - lastSweep < windowMs) return;
    lastSweep = now;
    for (const [key, stamps] of hits) {
      const fresh = stamps.filter((t) => now - t < windowMs);
      if (fresh.length) hits.set(key, fresh);
      else hits.delete(key);
    }
    // Still too many keys (e.g. a distributed flood): forget the oldest.
    if (hits.size > maxKeys) {
      let excess = hits.size - maxKeys;
      for (const key of hits.keys()) {
        if (excess-- <= 0) break;
        hits.delete(key);
      }
    }
  }

  function recent(key: string, now: number): number[] {
    const stamps = hits.get(key);
    if (!stamps) return [];
    const fresh = stamps.filter((t) => now - t < windowMs);
    if (fresh.length !== stamps.length) {
      if (fresh.length) hits.set(key, fresh);
      else hits.delete(key);
    }
    return fresh;
  }

  return {
    /** Is this key over the limit right now? Does not record a hit. */
    check(key: string, now = Date.now()): RateLimitResult {
      sweep(now);
      const stamps = recent(key, now);
      if (stamps.length < limit) return { limited: false, retryAfter: 0 };
      const oldest = stamps[0] ?? now;
      return { limited: true, retryAfter: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
    },

    /** Record one hit for this key. */
    hit(key: string, now = Date.now()) {
      const stamps = recent(key, now);
      stamps.push(now);
      hits.set(key, stamps);
      if (hits.size > maxKeys) sweep(now, true);
    },
  };
}
