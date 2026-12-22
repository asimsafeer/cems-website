'use client'

import { useEffect } from 'react'

import { outboundTarget, trackEvent } from '@/lib/analytics'

/**
 * One click listener for the whole site: outbound links (floridhotels.com, social profiles) and
 * project document downloads. Nothing fires until a visitor clicks, so nothing runs before the
 * page is interactive.
 */
export function AnalyticsEvents() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]')
      if (!(link instanceof HTMLAnchorElement)) return
      const project = link.dataset.trackProject
      if (project) {
        void trackEvent('document_downloaded', { project })
        return
      }
      const target = outboundTarget(link.href, window.location.host)
      if (target) void trackEvent('outbound_click', { target })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
