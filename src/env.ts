import { z } from 'zod'

/**
 * Typed, validated environment. SERVER ONLY: never import this from a client component,
 * it holds secrets. `pnpm build` and `pnpm payload migrate` import it (through
 * next.config.ts and payload.config.ts), so a missing variable stops the build with a
 * readable message instead of failing at runtime.
 *
 * Every variable the code reads must be declared here AND listed in .env.example
 * (`pnpm check:env` compares the two).
 */

const url = (name: string) =>
  z
    .string({ error: `${name} is required` })
    .min(1, `${name} is required`)
    .refine((value) => URL.canParse(value), { message: `${name} must be a valid URL` })

const secret = (name: string, min: number) =>
  z
    .string({ error: `${name} is required` })
    .min(min, `${name} is required and must be at least ${min} characters`)

const nonEmpty = (name: string) =>
  z.string({ error: `${name} is required` }).min(1, `${name} is required`)

export const envSchema = z.object({
  // Database (Neon)
  DATABASE_URI: url('DATABASE_URI'),
  DATABASE_URI_UNPOOLED: url('DATABASE_URI_UNPOOLED'),
  DATABASE_PUSH: z.enum(['true', 'false']).optional(),

  // Payload / app
  PAYLOAD_SECRET: secret('PAYLOAD_SECRET', 32),
  CRON_SECRET: secret('CRON_SECRET', 16),
  PREVIEW_SECRET: secret('PREVIEW_SECRET', 16),
  NEXT_PUBLIC_SERVER_URL: url('NEXT_PUBLIC_SERVER_URL').refine((v) => !v.endsWith('/'), {
    message: 'NEXT_PUBLIC_SERVER_URL must not end with a slash',
  }),
  ENABLE_COMPONENT_LAB: z.enum(['1', '0']).optional(),
  ALLOW_FIRST_USER: z.enum(['true', 'false', '']).optional(),

  // Media storage (Cloudflare R2, S3 compatible)
  R2_BUCKET: nonEmpty('R2_BUCKET'),
  R2_ENDPOINT: url('R2_ENDPOINT'),
  R2_ACCESS_KEY_ID: nonEmpty('R2_ACCESS_KEY_ID'),
  R2_SECRET_ACCESS_KEY: nonEmpty('R2_SECRET_ACCESS_KEY'),
  R2_PUBLIC_URL: url('R2_PUBLIC_URL').refine((v) => !v.endsWith('/'), {
    message: 'R2_PUBLIC_URL must not end with a slash',
  }),
  R2_PREFIX: z.string().optional(),
  // Bucket for CV files. Should have no public domain; empty falls back to R2_BUCKET (under a random key).
  R2_PRIVATE_BUCKET: z.string().optional(),

  // Email (Resend)
  RESEND_API_KEY: nonEmpty('RESEND_API_KEY'),
  EMAIL_FROM: z.email({ error: 'EMAIL_FROM must be a valid email address' }),
  EMAIL_FROM_NAME: z.string().optional(),

  // Salt for the one-way hash of visitor IP addresses (32+ random characters)
  IP_HASH_SALT: secret('IP_HASH_SALT', 16),
  // CI and local only: "1" skips sending, "fail" simulates Resend being down. Refused on production.
  EMAIL_CAPTURE: z.enum(['1', '0', 'fail', '']).optional(),
  // CI and local only: "1" keeps CV files in this server's memory instead of R2. Refused on production.
  CV_CAPTURE: z.enum(['1', '0', '']).optional(),

  // Spam protection (Cloudflare Turnstile)
  TURNSTILE_SITE_KEY: nonEmpty('TURNSTILE_SITE_KEY'),
  TURNSTILE_SECRET_KEY: nonEmpty('TURNSTILE_SECRET_KEY'),
})

export type Env = z.infer<typeof envSchema>

export class EnvError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'EnvError'
  }
}

/** Parse a variable bag. Throws EnvError listing every problem at once. */
export function parseEnv(source: Record<string, string | undefined> = process.env): Env {
  const result = envSchema.safeParse(source)
  if (result.success) return result.data

  const lines = result.error.issues.map((issue) => {
    const key = issue.path.join('.')
    return `  - ${key}: ${issue.message}`
  })
  throw new EnvError(
    [
      'Invalid or missing environment variables:',
      ...lines,
      '',
      'Copy .env.example to .env and fill in the values (see README.md, "Environment").',
    ].join('\n'),
  )
}

let cached: Env | undefined

/** Validated env, parsed once. Throws EnvError when anything is missing or malformed. */
export function getEnv(): Env {
  cached ??= parseEnv()
  return cached
}
