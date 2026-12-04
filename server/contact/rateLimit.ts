interface BucketEntry {
  timestamps: number[]
}

const WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5

const buckets = new Map<string, BucketEntry>()

export interface RateLimitDecision {
  allowed: boolean
  retryAfterSeconds: number
  remaining: number
}

export interface RateLimitOptions {
  windowMs?: number
  maxRequests?: number
}

/**
 * Lightweight sliding-window rate limiter keyed by client identifier.
 * Effective in persistent Node processes and warm serverless instances.
 * For distributed edge deployments, back this interface with Redis/Upstash KV.
 */
export function checkRateLimit(
  key: string,
  now = Date.now(),
  options?: RateLimitOptions
): RateLimitDecision {
  const windowMs = options?.windowMs ?? WINDOW_MS
  const maxRequests = options?.maxRequests ?? MAX_REQUESTS_PER_WINDOW
  const entry = buckets.get(key) ?? { timestamps: [] }
  const cutoff = now - windowMs
  const active = entry.timestamps.filter((t) => t > cutoff)

  if (active.length >= maxRequests) {
    const oldest = active[0]
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000))
    buckets.set(key, { timestamps: active })
    return {
      allowed: false,
      retryAfterSeconds,
      remaining: 0,
    }
  }

  active.push(now)
  buckets.set(key, { timestamps: active })

  // Periodically prune stale entries so memory remains bounded
  if (buckets.size > 500) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.every((t) => t <= cutoff)) {
        buckets.delete(k)
      }
    }
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: maxRequests - active.length,
  }
}
