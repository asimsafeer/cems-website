import { describe, expect, it } from 'vitest'

import { redirects } from '../../redirects'
import { FIXED_REDIRECTS, LEGACY_REDIRECTS, WORDPRESS_REDIRECTS } from '@/lib/legacyRedirects'
import { findLoops, indexRedirects, resolveRedirect } from '@/lib/redirects'
import { route } from '../../scripts/lib/migrate/steps/pages'

const EXPECTED: Record<string, string> = {
  '/index.html': '/',
  '/about.html': '/about',
  '/team.html': '/team',
  '/energy.html': '/businesses/energy',
  '/mep.html': '/businesses/mep',
  '/om.html': '/businesses/om',
  '/hospitality.html': '/businesses/hospitality',
  '/poultry.html': '/businesses/poultry',
  '/projects.html': '/projects',
  '/contact.html': '/contact',
}

describe('legacy redirects', () => {
  it('cover the ten pages of the prototype and nothing else', () => {
    expect(Object.fromEntries(LEGACY_REDIRECTS.map((r) => [r.from, r.to]))).toEqual(EXPECTED)
  })

  it('are served by next.config as a 301, not a 308', async () => {
    const served = (await redirects?.()) ?? []
    for (const [from, to] of Object.entries(EXPECTED)) {
      const rule = served.find((r) => r.source === from)
      expect(rule, from).toMatchObject({ destination: to, statusCode: 301 })
      expect(rule).not.toHaveProperty('permanent')
    }
  })

  it('cover the 16 WordPress pages with no page of the same address here, also as a 301', async () => {
    expect(WORDPRESS_REDIRECTS).toHaveLength(16)
    const served = (await redirects?.()) ?? []
    for (const { from, to } of WORDPRESS_REDIRECTS) {
      expect(
        served.find((r) => r.source === from),
        from,
      ).toMatchObject({ destination: to, statusCode: 301 })
    }
  })

  it('have no duplicates, loops or chains', () => {
    const map = indexRedirects([...FIXED_REDIRECTS])
    expect(map.size).toBe(FIXED_REDIRECTS.length)
    expect(findLoops([...FIXED_REDIRECTS])).toEqual([])
    for (const { from, to } of FIXED_REDIRECTS) expect(resolveRedirect(from, map), from).toBe(to)
  })

  it('send the same places that links inside the imported copy are rewritten to', () => {
    for (const [from, to] of Object.entries(EXPECTED)) expect(route(from.slice(1)), from).toBe(to)
    expect(route('contact.html#enquiry')).toBe('/contact#enquiry')
  })

  it('leave anchors on the same page and external links alone', () => {
    expect(route('#services')).toBe('#services')
    expect(route('https://www.floridhotels.com')).toBe('https://www.floridhotels.com')
    expect(route('tel:+92917086780')).toBe('tel:+92917086780')
  })
})
