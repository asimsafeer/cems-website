import { describe, expect, it } from 'vitest'

import { verifyTurnstile } from '@/lib/turnstile'

// Cloudflare's documented testing keys. These calls go to the real siteverify endpoint.
// https://developers.cloudflare.com/turnstile/troubleshooting/testing/
const SECRET_ALWAYS_PASSES = '1x0000000000000000000000000000000AA'
const SECRET_ALWAYS_FAILS = '2x0000000000000000000000000000000AA'
const DUMMY_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX'

describe('verifyTurnstile (live Cloudflare siteverify)', () => {
  it('accepts the widget test token', async () => {
    const result = await verifyTurnstile({ token: DUMMY_TOKEN, secret: SECRET_ALWAYS_PASSES })
    expect(result.success).toBe(true)
  })

  it('rejects a token when verification fails', async () => {
    const result = await verifyTurnstile({ token: DUMMY_TOKEN, secret: SECRET_ALWAYS_FAILS })
    expect(result.success).toBe(false)
    expect(result.errorCodes.length).toBeGreaterThan(0)
  })

  it('rejects a bad token against a secret that does not exist', async () => {
    const result = await verifyTurnstile({ token: 'not-a-real-token', secret: 'bad-secret' })
    expect(result.success).toBe(false)
  })

  it('rejects an empty or missing token without calling Cloudflare', async () => {
    const neverCalled = (() => {
      throw new Error('should not be called')
    }) as unknown as typeof fetch
    for (const token of [undefined, null, '']) {
      const result = await verifyTurnstile({
        token,
        secret: SECRET_ALWAYS_PASSES,
        fetchImpl: neverCalled,
      })
      expect(result).toEqual({ success: false, errorCodes: ['missing-input-response'] })
    }
  })

  it('fails closed when Cloudflare is unreachable', async () => {
    const down = (async () => {
      throw new Error('network down')
    }) as unknown as typeof fetch
    const result = await verifyTurnstile({
      token: DUMMY_TOKEN,
      secret: SECRET_ALWAYS_PASSES,
      fetchImpl: down,
    })
    expect(result.success).toBe(false)
    expect(result.errorCodes).toEqual(['verification-unavailable'])
  })
})
