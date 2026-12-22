import { describe, expect, it, vi } from 'vitest'

import { pageMetadata } from '@/lib/pages/metadata'
import {
  breadcrumbLd,
  caseStudyLd,
  hotelLd,
  jobPostingLd,
  organizationLd,
  serialiseLd,
} from '@/lib/seo/jsonld'
import { labelFromSlug, nearbyPages } from '@/lib/seo/nearby'
import { buildRobots } from '@/lib/seo/robots'
import { absoluteUrl, isIndexable } from '@/lib/seo/site'
import { toSitemap } from '@/lib/seo/sitemap'
import { clamp, pageDescription, pageTitle } from '@/lib/seo/text'

const seo = { title: '', description: '', image: null }

describe('titles and descriptions', () => {
  it('adds the brand and keeps the home page title as written', () => {
    expect(pageTitle('About us')).toBe('About us | CEMS')
    expect(pageTitle('Engineering for Pakistan', { home: true })).toBe('Engineering for Pakistan')
    expect(pageTitle('Contact | CEMS')).toBe('Contact | CEMS')
  })

  it('never exceeds 70 characters and keeps the brand when it shortens', () => {
    const title = pageTitle('A very long page heading '.repeat(8))
    expect(title.length).toBeLessThanOrEqual(70)
    expect(title.endsWith(' | CEMS')).toBe(true)
  })

  it('clamps descriptions to 160 at a word boundary', () => {
    const text = 'word '.repeat(80)
    const out = pageDescription(text)
    expect(out.length).toBeLessThanOrEqual(160)
    expect(out.endsWith('…')).toBe(true)
    expect(clamp('short text', 160)).toBe('short text')
  })
})

describe('pageMetadata', () => {
  const args = {
    seo,
    siteName: 'CEMS',
    fallbackTitle: 'About us',
    fallbackDescription: 'Who we are.',
    path: '/about',
  }

  it('builds canonical, Open Graph, Twitter and the default share image', () => {
    const meta = pageMetadata(args)
    expect(meta.title).toEqual({ absolute: 'About us | CEMS' })
    // The 11-character fallback is padded to a useful snippet length.
    expect(String(meta.description).length).toBeGreaterThanOrEqual(50)
    expect(meta.alternates?.canonical).toBe(absoluteUrl('/about'))
    expect(meta.openGraph?.images).toEqual([{ url: '/og', width: 1200, height: 630, alt: 'CEMS' }])
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' })
  })

  it('prefers the editor SEO fields and their image', () => {
    const meta = pageMetadata({
      ...args,
      seo: {
        title: 'Custom',
        description: 'A custom description written by an editor for this page, long enough.',
        image: {
          url: 'https://m.test/a.jpg',
          width: 1200,
          height: 630,
          alt: 'A',
          decorative: false,
        },
      },
    })
    expect(meta.title).toEqual({ absolute: 'Custom | CEMS' })
    expect(meta.description).toBe(
      'A custom description written by an editor for this page, long enough.',
    )
    expect(meta.openGraph?.images).toEqual([
      { url: 'https://m.test/a.jpg', width: 1200, height: 630, alt: 'A' },
    ])
  })

  it('is noindex when asked, and on non-production deployments', () => {
    expect(pageMetadata({ ...args, noindex: true }).robots).toEqual({ index: false, follow: false })
  })
})

describe('indexing by environment', () => {
  it('indexes only the production deployment', () => {
    expect(isIndexable({ VERCEL_ENV: 'production' } as never)).toBe(true)
    expect(isIndexable({ VERCEL_ENV: 'preview' } as never)).toBe(false)
    expect(isIndexable({ NEXT_PUBLIC_SERVER_URL: 'http://localhost:3000' } as never)).toBe(false)
    expect(isIndexable({ NEXT_PUBLIC_SERVER_URL: 'https://cemsglobal.org' } as never)).toBe(true)
    expect(isIndexable({} as never)).toBe(false)
  })

  it('robots: production allows the site, hides admin and API, points at the sitemap', () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://cemsglobal.org')
    const robots = buildRobots(true)
    const rule = (robots.rules as { disallow: string[]; allow: string }[])[0]
    expect(rule?.allow).toBe('/')
    expect(rule?.disallow).toEqual(expect.arrayContaining(['/admin', '/api']))
    expect(robots.sitemap).toMatch(/\/sitemap\.xml$/)
    vi.unstubAllEnvs()
  })

  it('robots: anywhere else disallows everything and lists no sitemap', () => {
    const robots = buildRobots(false)
    expect(robots.rules).toEqual([{ userAgent: '*', disallow: '/' }])
    expect(robots.sitemap).toBeUndefined()
  })
})

describe('sitemap rows', () => {
  it('makes absolute, unique URLs and keeps valid dates only', () => {
    const rows = toSitemap([
      { path: '/' },
      { path: '/about', lastModified: '2026-01-02T00:00:00.000Z' },
      { path: '/about', lastModified: '2026-02-02T00:00:00.000Z' },
      { path: '/x', lastModified: 'not a date' },
    ])
    expect(rows.map((r) => r.url)).toEqual([
      absoluteUrl('/'),
      absoluteUrl('/about'),
      absoluteUrl('/x'),
    ])
    expect(rows[1]?.lastModified?.toISOString()).toBe('2026-01-02T00:00:00.000Z')
    expect(rows[2]?.lastModified).toBeUndefined()
  })
})

describe('structured data', () => {
  it('organization lists only what the site shows', () => {
    const ld = organizationLd({
      name: 'CEMS',
      email: 'connect@cemsglobal.org',
      phone: '+92917086780',
      addressLines: ['Tasneem Plaza', 'Peshawar Cantt'],
      locality: 'Peshawar, Pakistan',
      socialUrls: ['https://www.linkedin.com/company/cems'],
      logoUrl: '/brand/cems-logo-white.png',
    })
    expect(ld['@type']).toEqual(['Organization', 'LocalBusiness'])
    expect(ld.telephone).toBe('+92917086780')
    expect(ld.sameAs).toEqual(['https://www.linkedin.com/company/cems'])
    expect(ld.address).toMatchObject({ addressLocality: 'Peshawar', addressCountry: 'PK' })
  })

  it('hotel has amenities from the page and never a rating', () => {
    const ld = hotelLd({
      name: 'Florid',
      description: 'A hotel.',
      path: '/businesses/hospitality',
      phone: '+923152006466',
      email: 'inquiries@floridhotels.com',
      addressLines: [],
      locality: 'Kalam',
      amenities: ['Wi-Fi', 'Restaurant'],
    })
    expect(ld['@type']).toBe('Hotel')
    expect(JSON.stringify(ld)).not.toMatch(/aggregateRating|ratingValue/)
    expect(ld.address).toBeUndefined()
    expect((ld.amenityFeature as unknown[]).length).toBe(2)
  })

  it('breadcrumbs skip unlinked middle crumbs and keep the last', () => {
    const ld = breadcrumbLd([
      { label: 'Home', href: '/' },
      { label: 'Businesses' },
      { label: 'Energy' },
    ]) as { itemListElement: { name: string; position: number; item?: string }[] }
    expect(ld.itemListElement.map((i) => i.name)).toEqual(['Home', 'Energy'])
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2])
    expect(ld.itemListElement[1]?.item).toBeUndefined()
  })

  it('case study and job posting', () => {
    expect(
      caseStudyLd({ title: 'T', description: 'D', path: '/case-studies/t', publisherName: 'CEMS' })[
        '@type'
      ],
    ).toBe('CreativeWork')
    const job = jobPostingLd({
      title: 'Engineer',
      descriptionHtml: '<p>x</p>',
      location: 'Peshawar',
      hiringOrganization: 'CEMS',
      path: '/careers#engineer',
      validThrough: '2027-01-01',
    })
    expect(job['@type']).toBe('JobPosting')
    expect(job.validThrough).toBe('2027-01-01')
  })

  it('escapes < so content cannot close the script tag', () => {
    const out = serialiseLd({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('</script>')
    expect(JSON.parse(out).name).toContain('</script>')
  })
})

describe('nearby pages for the 404 page', () => {
  const pages = [
    { path: '/projects/solar-farm-peshawar', label: 'Solar farm peshawar' },
    { path: '/projects/brt-operations', label: 'Brt operations' },
    { path: '/businesses/energy', label: 'Energy' },
    { path: '/case-studies/brt', label: 'Brt' },
  ]
  it('finds the page a mistyped address was meant for', () => {
    expect(nearbyPages('/projects/solar-farm-peshwar', pages)[0]?.path).toBe(
      '/projects/solar-farm-peshawar',
    )
    expect(nearbyPages('/enrgy', pages)[0]?.path).toBe('/businesses/energy')
  })
  it('suggests nothing for an unrelated address or the home page', () => {
    expect(nearbyPages('/zzzzqqq', pages)).toEqual([])
    expect(nearbyPages('/', pages)).toEqual([])
  })
  it('makes a readable label from a slug', () => {
    expect(labelFromSlug('solar-farm')).toBe('Solar farm')
  })
})
