import { describe, expect, it } from 'vitest'

import { assertSafeToSeed, seedBlockers, SeedRefusedError } from '@/lib/seedGuard'

const LOCAL = 'postgresql://cems:cems@127.0.0.1:5433/cems_dev'

describe('seed guard', () => {
  it('allows a local database and the CI service container', () => {
    expect(seedBlockers({ DATABASE_URI: LOCAL })).toEqual([])
    expect(
      seedBlockers({ DATABASE_URI: 'postgresql://u:p@localhost:5432/cems_ci', CI: 'true' }),
    ).toEqual([])
    expect(seedBlockers({ DATABASE_URI: 'postgresql://u:p@postgres:5432/db' })).toEqual([])
  })

  it('refuses production, whatever the database', () => {
    expect(seedBlockers({ NODE_ENV: 'production', DATABASE_URI: LOCAL })).toEqual([
      'NODE_ENV is "production"',
    ])
  })

  it('refuses anything on Vercel', () => {
    expect(seedBlockers({ VERCEL: '1', DATABASE_URI: LOCAL })).toContain('running on Vercel')
    expect(seedBlockers({ VERCEL_ENV: 'preview', DATABASE_URI: LOCAL })).toContain(
      'running on Vercel',
    )
  })

  it.each([
    'postgresql://u:p@ep-cool-name-123456-pooler.us-east-1.aws.neon.tech/db?sslmode=require',
    'postgresql://u:p@ep-cool-name-123456.us-east-1.aws.neon.tech/db',
    'postgresql://u:p@db.example.com:5432/cems',
    'postgresql://u:p@10.0.0.5:5432/cems',
    'postgresql://u:p@localhost.evil.example/cems',
  ])('refuses the hosted database %s', (uri) => {
    expect(seedBlockers({ DATABASE_URI: uri })).not.toEqual([])
  })

  it('refuses a missing or malformed DATABASE_URI', () => {
    expect(seedBlockers({})).toEqual(['DATABASE_URI is not set'])
    expect(seedBlockers({ DATABASE_URI: 'not a url' })).toEqual(['DATABASE_URI is not a valid URL'])
  })

  it('reports every reason at once, and throws with them', () => {
    const env = {
      NODE_ENV: 'production',
      VERCEL: '1',
      DATABASE_URI: 'postgresql://u:p@x.neon.tech/db',
    }
    expect(seedBlockers(env)).toHaveLength(3)
    expect(() => assertSafeToSeed(env)).toThrow(SeedRefusedError)
    expect(() => assertSafeToSeed(env)).toThrow(/Refusing to seed test data/)
    expect(() => assertSafeToSeed({ DATABASE_URI: LOCAL })).not.toThrow()
  })
})
