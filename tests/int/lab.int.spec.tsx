import { afterEach, describe, expect, it, vi } from 'vitest'

import ComponentLab from '@/app/(frontend)/(site)/%5Fcomponents/page'

afterEach(() => vi.unstubAllEnvs())

const isNotFound = (error: unknown) =>
  error instanceof Error &&
  ('digest' in error
    ? String((error as { digest: string }).digest).includes('NEXT_HTTP_ERROR_FALLBACK;404')
    : /NEXT_HTTP_ERROR_FALLBACK|NEXT_NOT_FOUND/.test(error.message))

describe('component lab route', () => {
  it('returns 404 in production even when the flag is on', () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.stubEnv('ENABLE_COMPONENT_LAB', '1')
    expect(() => ComponentLab()).toThrowError()
    try {
      ComponentLab()
    } catch (error) {
      expect(isNotFound(error)).toBe(true)
    }
  })

  it('returns 404 when the flag is off', () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.stubEnv('ENABLE_COMPONENT_LAB', '0')
    try {
      ComponentLab()
      expect.unreachable()
    } catch (error) {
      expect(isNotFound(error)).toBe(true)
    }
  })

  it('renders when explicitly enabled outside production', () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.stubEnv('ENABLE_COMPONENT_LAB', '1')
    expect(() => ComponentLab()).not.toThrow()
  })
})
