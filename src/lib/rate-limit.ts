import { createHash } from 'node:crypto';

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/** Best-effort per-process throttle. Use a shared store for multi-instance production deployments. */
export function checkRateLimit(request: Request, scope: string, max: number, windowMs: number) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const client = (request.headers.get('x-real-ip') || forwarded || 'unknown').slice(0, 100);
  const key = createHash('sha256').update(`${scope}:${client}`).digest('hex');
  const now = Date.now();
  if (buckets.size >= 10_000) {
    for (const [entryKey, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(entryKey);
    if (buckets.size >= 20_000 && !buckets.has(key)) return { allowed: false, retryAfter: Math.ceil(windowMs / 1000) };
  }
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }
  current.count += 1;
  if (current.count <= max) return { allowed: true, retryAfter: 0 };
  return { allowed: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
}
