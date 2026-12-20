import { absoluteUrl } from './site'

/**
 * schema.org JSON-LD builders. Pure functions: they take what the page already shows and return a
 * plain object, so the structured data can never say more than the visible page does.
 */

export type Crumb = { label: string; href?: string }

type Json = Record<string, unknown>

export type OrgInput = {
  name: string
  email: string
  phone: string
  addressLines: string[]
  locality: string
  socialUrls: string[]
  logoUrl?: string
}

const ORG_ID = '/#organization'

const postal = (lines: string[], locality: string): Json => ({
  '@type': 'PostalAddress',
  streetAddress: lines.join(', '),
  addressLocality: locality.split(',')[0]?.trim() || undefined,
  addressCountry: 'PK',
})

/** Organization + LocalBusiness for the head office (Home and Contact). */
export function organizationLd(input: OrgInput): Json {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness'],
    '@id': absoluteUrl(ORG_ID),
    name: input.name,
    url: absoluteUrl('/'),
    email: input.email,
    telephone: input.phone,
    address: postal(input.addressLines, input.locality),
    ...(input.logoUrl
      ? { logo: absoluteUrl(input.logoUrl), image: absoluteUrl(input.logoUrl) }
      : {}),
    ...(input.socialUrls.length ? { sameAs: input.socialUrls } : {}),
  }
}

export type HotelInput = {
  name: string
  description: string
  path: string
  phone: string
  email: string
  addressLines: string[]
  locality: string
  imageUrl?: string
  amenities: string[]
  websiteUrl?: string
}

/** Hotel for Florid. Amenities are the facilities shown on the page; no rating (no real review data feed). */
export function hotelLd(input: HotelInput): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    telephone: input.phone,
    email: input.email,
    ...(input.addressLines.length ? { address: postal(input.addressLines, input.locality) } : {}),
    ...(input.imageUrl ? { image: absoluteUrl(input.imageUrl) } : {}),
    ...(input.amenities.length
      ? {
          amenityFeature: input.amenities.map((name) => ({
            '@type': 'LocationFeatureSpecification',
            name,
            value: true,
          })),
        }
      : {}),
    ...(input.websiteUrl ? { sameAs: [input.websiteUrl] } : {}),
    parentOrganization: { '@id': absoluteUrl(ORG_ID) },
  }
}

/** BreadcrumbList. Crumbs without a link (a label only) are kept only when last, as the schema needs an `item` otherwise. */
export function breadcrumbLd(crumbs: Crumb[]): Json {
  const usable = crumbs.filter((crumb, index) => crumb.href || index === crumbs.length - 1)
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: usable.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      ...(crumb.href ? { item: absoluteUrl(crumb.href) } : {}),
    })),
  }
}

/** A case study as a CreativeWork (article-like). */
export function caseStudyLd(input: {
  title: string
  description: string
  path: string
  imageUrl?: string
  publisherName: string
}): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: input.title,
    headline: input.title,
    description: input.description,
    url: absoluteUrl(input.path),
    ...(input.imageUrl ? { image: absoluteUrl(input.imageUrl) } : {}),
    publisher: { '@type': 'Organization', name: input.publisherName, '@id': absoluteUrl(ORG_ID) },
  }
}

export type JobInput = {
  title: string
  descriptionHtml: string
  datePosted?: string
  validThrough?: string
  employmentType?: string
  location: string
  hiringOrganization: string
  path: string
}

/** JobPosting for an open job. Only emit for jobs that are open and not past their closing date. */
export function jobPostingLd(input: JobInput): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: input.title,
    description: input.descriptionHtml,
    url: absoluteUrl(input.path),
    ...(input.datePosted ? { datePosted: input.datePosted } : {}),
    ...(input.validThrough ? { validThrough: input.validThrough } : {}),
    ...(input.employmentType ? { employmentType: input.employmentType } : {}),
    hiringOrganization: { '@type': 'Organization', name: input.hiringOrganization },
    jobLocation: {
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressLocality: input.location, addressCountry: 'PK' },
    },
  }
}

/** Serialise for a `<script type="application/ld+json">`: `<` is escaped so content can never close the tag. */
export function serialiseLd(data: Json | Json[]): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}
