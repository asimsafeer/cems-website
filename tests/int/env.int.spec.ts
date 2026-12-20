import { describe, expect, it } from 'vitest'

import { EnvError, envSchema, parseEnv } from '@/env'

const valid: Record<string, string> = {
  DATABASE_URI: 'postgresql://u:p@host-pooler.neon.tech/db?sslmode=require',
  DATABASE_URI_UNPOOLED: 'postgresql://u:p@host.neon.tech/db?sslmode=require',
  PAYLOAD_SECRET: 'a'.repeat(32),
  CRON_SECRET: 'b'.repeat(16),
  PREVIEW_SECRET: 'c'.repeat(16),
  NEXT_PUBLIC_SERVER_URL: 'http://localhost:3000',
  R2_BUCKET: 'bucket',
  R2_ENDPOINT: 'https://acct.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: 'id',
  R2_SECRET_ACCESS_KEY: 'secret',
  R2_PUBLIC_URL: 'https://media.example.org',
  RESEND_API_KEY: 're_x',
  EMAIL_FROM: 'no-reply@example.org',
  IP_HASH_SALT: 'd'.repeat(16),
  TURNSTILE_SITE_KEY: 'site',
  TURNSTILE_SECRET_KEY: 'secret',
}

const requiredKeys = Object.entries(envSchema.shape)
  .filter(([, schema]) => !schema.safeParse(undefined).success)
  .map(([key]) => key)

describe('env loader', () => {
  it('accepts a complete environment', () => {
    expect(parseEnv(valid).R2_BUCKET).toBe('bucket')
  })

  it('knows every required variable', () => {
    expect(requiredKeys.sort()).toEqual(Object.keys(valid).sort())
  })

  it.each(Object.keys(valid))('names %s in the error when it is missing', (key) => {
    const { [key]: _removed, ...rest } = valid
    expect(() => parseEnv(rest)).toThrowError(EnvError)
    expect(() => parseEnv(rest)).toThrowError(new RegExp(`- ${key}: `))
  })

  it('reports every problem at once, with guidance', () => {
    try {
      parseEnv({})
      expect.unreachable()
    } catch (error) {
      const message = (error as Error).message
      expect(message).toContain('Invalid or missing environment variables')
      expect(message).toContain('DATABASE_URI')
      expect(message).toContain('TURNSTILE_SECRET_KEY')
      expect(message).toContain('.env.example')
    }
  })

  it('rejects malformed values', () => {
    expect(() => parseEnv({ ...valid, NEXT_PUBLIC_SERVER_URL: 'http://x.org/' })).toThrowError(
      /trailing slash|must not end with a slash/,
    )
    expect(() => parseEnv({ ...valid, PAYLOAD_SECRET: 'short' })).toThrowError(/PAYLOAD_SECRET/)
    expect(() => parseEnv({ ...valid, EMAIL_FROM: 'nope' })).toThrowError(/EMAIL_FROM/)
  })
})
