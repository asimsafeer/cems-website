/**
 * Security headers for every route, built once at startup (next.config.ts) from the environment.
 *
 * CSP decision (docs/security.md): a nonce-based policy forces every page to render per request,
 * which would give up static generation and the cache (and the performance budget with it). The
 * public pages are static, so scripts are allowed from our own origin, Cloudflare Turnstile and
 * Vercel Analytics, plus inline scripts ('unsafe-inline': Next.js's own bootstrap and the theme
 * initialiser). Everything else is locked down: no plugins, no foreign frames, no foreign form
 * targets, no framing by other sites, and no eval in production.
 */

export type HeaderEnv = {
  isDev: boolean
  /** Origin of the public media host, e.g. https://media.example.org */
  mediaOrigin: string
  /** Origin of the storage API that browsers upload to directly (R2), e.g. https://x.r2.cloudflarestorage.com */
  storageOrigin: string
  /** https site: add upgrade-insecure-requests. */
  secure: boolean
}

const originOf = (value: string): string => {
  try {
    return new URL(value).origin
  } catch {
    return ''
  }
}

export const toHeaderEnv = (env: {
  R2_PUBLIC_URL: string
  R2_ENDPOINT: string
  NEXT_PUBLIC_SERVER_URL: string
  NODE_ENV?: string
}): HeaderEnv => ({
  isDev: env.NODE_ENV === 'development',
  mediaOrigin: originOf(env.R2_PUBLIC_URL),
  storageOrigin: originOf(env.R2_ENDPOINT),
  secure: env.NEXT_PUBLIC_SERVER_URL.startsWith('https://'),
})

export function buildCsp(env: HeaderEnv): string {
  const unique = (...values: string[]) => [...new Set(values.filter(Boolean))].join(' ')
  const directives = [
    `default-src 'self'`,
    `script-src ${unique(
      `'self'`,
      `'unsafe-inline'`,
      env.isDev ? `'unsafe-eval'` : '',
      'https://challenges.cloudflare.com',
      'https://va.vercel-scripts.com',
    )}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src ${unique(`'self'`, 'data:', 'blob:', env.mediaOrigin)}`,
    `font-src 'self' data:`,
    `media-src ${unique(`'self'`, env.mediaOrigin)}`,
    `connect-src ${unique(
      `'self'`,
      env.mediaOrigin,
      env.storageOrigin,
      'https://challenges.cloudflare.com',
      'https://vitals.vercel-insights.com',
      'https://va.vercel-scripts.com',
    )}`,
    `frame-src https://challenges.cloudflare.com`,
    `worker-src 'self' blob:`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    // Same origin only: the admin's live preview shows the site in a frame on the same address.
    `frame-ancestors 'self'`,
    ...(env.secure ? ['upgrade-insecure-requests'] : []),
  ]
  return directives.join('; ')
}

export type Header = { key: string; value: string }

export function buildSecurityHeaders(env: HeaderEnv): Header[] {
  return [
    { key: 'Content-Security-Policy', value: buildCsp(env) },
    { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    { key: 'X-DNS-Prefetch-Control', value: 'on' },
  ]
}
