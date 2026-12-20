/**
 * Custom analytics events (Vercel Web Analytics, cookieless). Events carry no personal data: each
 * event has a fixed list of allowed properties, and a value is sent only if it looks like a slug
 * or a hostname (letters, digits, dots, dashes, underscores). Names, emails, phone numbers and
 * message text can never pass, even by mistake. Documented in docs/analytics.md.
 */

export const EVENT_PROPS = {
  enquiry_submitted: ['business', 'type'],
  application_submitted: [],
  document_downloaded: ['project'],
  estimator_used: [],
  outbound_click: ['target'],
} as const

export type EventName = keyof typeof EVENT_PROPS
export type EventProps = Record<string, string | undefined>

const SAFE_VALUE = /^[a-z0-9][a-z0-9._-]{0,59}$/i

/** Keep only the allowed properties whose values are safe. */
export function sanitiseEvent(name: EventName, props: EventProps = {}): Record<string, string> {
  const allowed: readonly string[] = EVENT_PROPS[name]
  const clean: Record<string, string> = {}
  for (const key of allowed) {
    const value = props[key]
    if (typeof value === 'string' && SAFE_VALUE.test(value)) clean[key] = value
  }
  return clean
}

/** Send an event from the browser. Does nothing on the server or if analytics is unavailable. */
export async function trackEvent(name: EventName, props: EventProps = {}): Promise<void> {
  if (typeof window === 'undefined' || !(name in EVENT_PROPS)) return
  try {
    const { track } = await import('@vercel/analytics')
    const clean = sanitiseEvent(name, props)
    track(name, clean)
  } catch {
    // Analytics must never break the page.
  }
}

/** The hostname of an outbound link, or null for same-site, non-http and malformed links. */
export function outboundTarget(href: string, currentHost: string): string | null {
  try {
    const url = new URL(href, `https://${currentHost}`)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    if (url.host === currentHost) return null
    return url.hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}
