'use client'

import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        options: {
          sitekey: string
          callback: (token: string) => void
          'expired-callback'?: () => void
          'error-callback'?: () => void
          appearance?: 'always' | 'execute' | 'interaction-only'
        },
      ) => string
      reset: (id?: string) => void
      remove: (id?: string) => void
    }
  }
}

const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.turnstile) return resolve()
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`)
    const script = existing ?? document.createElement('script')
    script.addEventListener('load', () => resolve())
    script.addEventListener('error', () => reject(new Error('turnstile script failed')))
    if (!existing) {
      script.src = SRC
      script.async = true
      document.head.appendChild(script)
    }
  })
}

/**
 * Cloudflare Turnstile. It stays invisible unless Cloudflare needs the visitor to do something.
 * The token goes into the hidden field `cf-turnstile-response` that Cloudflare adds, and is also reported to the form.
 * Bump `resetKey` after each send: a token works once.
 */
export function Turnstile({
  siteKey,
  onToken,
  resetKey = 0,
}: {
  siteKey: string
  onToken: (token: string) => void
  resetKey?: number
}) {
  const host = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  // Cloudflare puts the token into a hidden field called `cf-turnstile-response` inside this
  // container, before it calls us back. That field is what the form sends; there is no second copy.
  const report = onToken

  useEffect(() => {
    let cancelled = false
    const start = () => {
      loadScript()
        .then(() => {
          if (cancelled || !host.current || !window.turnstile || widget.current) return
          widget.current = window.turnstile.render(host.current, {
            sitekey: siteKey,
            appearance: 'interaction-only',
            callback: report,
            'expired-callback': () => report(''),
            'error-callback': () => report(''),
          })
        })
        .catch(() => report(''))
    }
    // The script is about 300 KB and busy on load: fetch it only when the form is within reach of
    // the viewport, so a form at the bottom of a page (Hospitality, Careers) does not slow the page.
    let observer: IntersectionObserver | undefined
    if (host.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer?.disconnect()
            start()
          }
        },
        { rootMargin: '800px 0px' },
      )
      observer.observe(host.current)
    } else start()
    return () => {
      cancelled = true
      observer?.disconnect()
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current)
      widget.current = null
    }
  }, [siteKey, report])

  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    report('')
    if (widget.current && window.turnstile) window.turnstile.reset(widget.current)
  }, [resetKey, report])

  return (
    <>
      <div ref={host} data-testid="turnstile" />
    </>
  )
}
