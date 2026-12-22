import type { Payload } from 'payload'
import { sql } from '@payloadcms/db-postgres'

/**
 * Counters live in Postgres (`rate-limits` collection) because functions are stateless: one
 * atomic upsert per attempt, keyed by scope + hashed subject + window start.
 */
export type Limit = { scope: string; max: number; windowSeconds: number }

export type LimitResult = { allowed: boolean; count: number; retryAfterSeconds: number }

/** Per IP: 5 per 10 minutes. Per email: 3 per hour. The no-JS path is held tighter. */
export const LIMITS = {
  ip: { scope: 'ip', max: 5, windowSeconds: 600 },
  ipNoScript: { scope: 'ip-noscript', max: 2, windowSeconds: 600 },
  email: { scope: 'email', max: 3, windowSeconds: 3600 },
  upload: { scope: 'upload', max: 10, windowSeconds: 600 },
} satisfies Record<string, Limit>

type Execute = { execute: (query: unknown) => Promise<{ rows: Record<string, unknown>[] }> }

/** Start of the fixed window containing `now`, in epoch seconds. */
export const windowStart = (now: number, windowSeconds: number): number =>
  Math.floor(now / 1000 / windowSeconds) * windowSeconds

/** Counts this attempt and says whether it is within the limit. `subject` must already be hashed. */
export async function hit(
  payload: Payload,
  limit: Limit,
  subject: string,
  now = Date.now(),
): Promise<LimitResult> {
  const start = windowStart(now, limit.windowSeconds)
  const key = `${limit.scope}:${subject}:${start}`
  const expires = new Date((start + limit.windowSeconds) * 1000)
  const db = (payload.db as unknown as { drizzle: Execute }).drizzle
  const result = await db.execute(sql`
    INSERT INTO "rate_limits" ("key", "count", "expires_at", "updated_at", "created_at")
    VALUES (${key}, 1, ${expires.toISOString()}, now(), now())
    ON CONFLICT ("key") DO UPDATE SET "count" = "rate_limits"."count" + 1, "updated_at" = now()
    RETURNING "count"`)
  const count = Number((result.rows[0] as { count: number | string }).count)
  const retryAfterSeconds = Math.max(1, Math.ceil(expires.getTime() / 1000 - now / 1000))
  return { allowed: count <= limit.max, count, retryAfterSeconds }
}

/** Deletes counters whose window is over. Run by the daily purge job. */
export async function purgeExpired(payload: Payload): Promise<void> {
  await payload.delete({
    collection: 'rate-limits',
    where: { expiresAt: { less_than: new Date().toISOString() } },
    overrideAccess: true,
  })
}

/** Grouped so the job file has one thing to import. */
export const rateLimitTable = { purgeExpired }
