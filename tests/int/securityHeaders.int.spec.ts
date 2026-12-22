import { describe, expect, it } from 'vitest'

import { buildCsp, buildSecurityHeaders, toHeaderEnv } from '@/lib/security/headers'
import { EVENT_PROPS, outboundTarget, sanitiseEvent } from '@/lib/analytics'

const env = toHeaderEnv({
  R2_PUBLIC_URL: 'https://media.cemsglobal.org',
  R2_ENDPOINT: 'https://abc.r2.cloudflarestorage.com',
  NEXT_PUBLIC_SERVER_URL: 'https://cemsglobal.org',
  NODE_ENV: 'production',
})

describe('content security policy', () => {
  const csp = buildCsp(env)
  const directive = (name: string) => csp.split('; ').find((d) => d.startsWith(`${name} `)) ?? ''

  it('locks down plugins, framing, bases and form targets', () => {
    expect(directive('object-src')).toBe("object-src 'none'")
    expect(directive('base-uri')).toBe("base-uri 'self'")
    expect(directive('form-action')).toBe("form-action 'self'")
    expect(directive('frame-ancestors')).toBe("frame-ancestors 'self'")
    expect(csp).toContain('upgrade-insecure-requests')
  })

  it('allows Turnstile, Vercel Analytics, the media host and R2 uploads, and nothing else', () => {
    expect(directive('script-src')).toContain('https://challenges.cloudflare.com')
    expect(directive('script-src')).toContain('https://va.vercel-scripts.com')
    expect(directive('frame-src')).toBe('frame-src https://challenges.cloudflare.com')
    expect(directive('img-src')).toContain('https://media.cemsglobal.org')
    expect(directive('connect-src')).toContain('https://abc.r2.cloudflarestorage.com')
    expect(directive('connect-src')).not.toMatch(/\*/)
  })

  it('has no eval in production and allows it only in development', () => {
    expect(directive('script-src')).not.toContain('unsafe-eval')
    expect(buildCsp({ ...env, isDev: true })).toContain("'unsafe-eval'")
  })

  it('does not upgrade requests on an http site', () => {
    expect(buildCsp({ ...env, secure: false })).not.toContain('upgrade-insecure-requests')
  })
})

describe('other security headers', () => {
  const headers = Object.fromEntries(buildSecurityHeaders(env).map((h) => [h.key, h.value]))
  it('sets the standard set', () => {
    expect(headers['Strict-Transport-Security']).toBe('max-age=31536000; includeSubDomains')
    expect(headers['X-Content-Type-Options']).toBe('nosniff')
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
    expect(headers['Permissions-Policy']).toMatch(/camera=\(\).*microphone=\(\).*geolocation=\(\)/)
    expect(headers['Cross-Origin-Opener-Policy']).toBe('same-origin')
  })
})

describe('analytics events carry no personal data', () => {
  it('keeps only the allowed, slug-shaped properties', () => {
    expect(
      sanitiseEvent('enquiry_submitted', {
        business: 'energy',
        type: 'project',
        email: 'a@b.com',
        message: 'hello there',
      }),
    ).toEqual({ business: 'energy', type: 'project' })
  })

  it('drops values that look like names, emails, numbers with spaces or text', () => {
    expect(sanitiseEvent('enquiry_submitted', { business: 'a@b.com', type: 'Jane Doe' })).toEqual(
      {},
    )
    expect(sanitiseEvent('document_downloaded', { project: 'a b' })).toEqual({})
    expect(sanitiseEvent('application_submitted', { business: 'energy' })).toEqual({})
  })

  it('lists every event with its properties', () => {
    expect(Object.keys(EVENT_PROPS).sort()).toEqual([
      'application_submitted',
      'document_downloaded',
      'enquiry_submitted',
      'estimator_used',
      'outbound_click',
    ])
  })

  it('reports the host of outbound links only', () => {
    expect(outboundTarget('https://www.floridhotels.com/rooms?x=1', 'cemsglobal.org')).toBe(
      'floridhotels.com',
    )
    expect(outboundTarget('/about', 'cemsglobal.org')).toBeNull()
    expect(outboundTarget('https://cemsglobal.org/x', 'cemsglobal.org')).toBeNull()
    expect(outboundTarget('mailto:a@b.com', 'cemsglobal.org')).toBeNull()
    expect(outboundTarget('tel:+92', 'cemsglobal.org')).toBeNull()
  })
})
