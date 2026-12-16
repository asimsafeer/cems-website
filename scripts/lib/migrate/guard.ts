/**
 * Decides whether the importer may run against the database in the environment. Pure, so every
 * rule is unit tested (like src/lib/seedGuard.ts for the test seed).
 *
 * `local`   : a database on this machine or the CI service container.
 * `preview` : a Neon database that is not production. Needs an explicit `--target preview`.
 * Production is never allowed in phase 3: the plan imports drafts to local and preview only.
 */
export type Target = 'local' | 'preview'

export type GuardEnv = {
  NODE_ENV?: string
  VERCEL?: string
  VERCEL_ENV?: string
  DATABASE_URI?: string
  R2_BUCKET?: string
  R2_PREFIX?: string
  CI?: string
  /** Database hosts known to be production (read from the git-ignored production env file). */
  productionHosts?: string[]
  /** R2 buckets known to be production. */
  productionBuckets?: string[]
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', 'postgres'])
const isNeon = (host: string) => /neon\.tech$|neon\.build$/i.test(host)

/** Empty list means the run is allowed. */
export function migrationBlockers(env: GuardEnv, target: Target): string[] {
  const blockers: string[] = []
  if (env.NODE_ENV === 'production') blockers.push('NODE_ENV is "production"')
  if (env.VERCEL || env.VERCEL_ENV) blockers.push('running on Vercel')
  if (env.R2_PREFIX) {
    blockers.push(
      'R2_PREFIX is set: the storage plugin then adds a "prefix" column the database does not have. Unset it.',
    )
  }
  const uri = env.DATABASE_URI ?? ''
  if (!uri || !URL.canParse(uri)) {
    blockers.push('DATABASE_URI is missing or not a URL')
    return blockers
  }
  const host = new URL(uri).hostname
  if ((env.productionHosts ?? []).some((h) => h && h === host)) {
    blockers.push(`database host "${host}" is the production database`)
  }
  if ((env.productionBuckets ?? []).some((b) => b && b === env.R2_BUCKET)) {
    blockers.push(`R2 bucket "${env.R2_BUCKET}" is the production bucket`)
  }
  if (/prod/i.test(env.R2_BUCKET ?? '') && !(env.productionBuckets ?? []).length) {
    blockers.push(`R2 bucket "${env.R2_BUCKET}" looks like production`)
  }
  if (target === 'local') {
    if (isNeon(host))
      blockers.push(`database host "${host}" is a Neon database; use --target preview`)
    else if (!LOCAL_HOSTS.has(host)) blockers.push(`database host "${host}" is not local`)
  } else if (!isNeon(host)) {
    blockers.push(`--target preview needs a Neon database, but the host is "${host}"`)
  }
  return blockers
}

export class MigrationRefusedError extends Error {
  constructor(blockers: string[]) {
    super(`Refusing to import:\n  - ${blockers.join('\n  - ')}`)
    this.name = 'MigrationRefusedError'
  }
}

export function assertMayMigrate(env: GuardEnv, target: Target): void {
  const blockers = migrationBlockers(env, target)
  if (blockers.length > 0) throw new MigrationRefusedError(blockers)
}
