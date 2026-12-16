/**
 * Refuses to let the test seed (scripts/seed-test.ts) touch anything but a throwaway database.
 * Pure, so every rule is unit tested. The seed wipes and recreates its own fixtures and must
 * never run against Neon or any hosted database.
 */
export type SeedEnv = {
  NODE_ENV?: string
  VERCEL?: string
  VERCEL_ENV?: string
  DATABASE_URI?: string
  /** Set to "1" in CI, where the database is a service container on localhost. */
  CI?: string
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', 'postgres'])

/** Empty list means safe. Otherwise each entry says what blocked the run. */
export function seedBlockers(env: SeedEnv): string[] {
  const blockers: string[] = []
  if (env.NODE_ENV === 'production') blockers.push('NODE_ENV is "production"')
  if (env.VERCEL || env.VERCEL_ENV) blockers.push('running on Vercel')
  const uri = env.DATABASE_URI ?? ''
  if (!uri) {
    blockers.push('DATABASE_URI is not set')
    return blockers
  }
  if (!URL.canParse(uri)) {
    blockers.push('DATABASE_URI is not a valid URL')
    return blockers
  }
  const host = new URL(uri).hostname
  if (/neon\.tech$|neon\.build$/i.test(host))
    blockers.push(`database host "${host}" is a Neon database`)
  else if (!LOCAL_HOSTS.has(host)) blockers.push(`database host "${host}" is not local`)
  return blockers
}

export class SeedRefusedError extends Error {
  constructor(blockers: string[]) {
    super(
      `Refusing to seed test data: ${blockers.join('; ')}. The test seed only runs against a local or CI database.`,
    )
    this.name = 'SeedRefusedError'
  }
}

export function assertSafeToSeed(env: SeedEnv): void {
  const blockers = seedBlockers(env)
  if (blockers.length > 0) throw new SeedRefusedError(blockers)
}
