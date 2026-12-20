import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import { safeHref } from '@/lib/href'
import { telHref } from '@/lib/phone'
import type { SocialPlatform } from '@/lib/siteDefaults'

import { mayShow, text, unclearedAllowed } from './common'
import {
  type MediaView,
  type SectionView,
  type SeoView,
  mediaView,
  sectionView,
  seoView,
} from './shared'

export type GuidanceView = { business: string; text: string; subject: string; placeholder: string }

export type ContactData = {
  seo: SeoView
  hero: { title: string; titleAccent: string; lead: string }
  quick: { callLabel: string; emailLabel: string; visitLabel: string; directionsLabel: string }
  form: SectionView
  guidance: GuidanceView[]
  successMessage: string
  errorMessage: string
  office: {
    companyName: string
    addressLines: string[]
    locationLine: string
    phone: { display: string; href: string | null }
    email: string
    hours: string
    whatsapp: string | null
    directionsUrl: string | null
  }
  social: {
    section: SectionView
    cards: { platform: SocialPlatform; label: string; text: string; url: string }[]
    /** Every link from settings, for the line under the hero. */
    links: { platform: SocialPlatform; url: string }[]
  }
  hotel: {
    section: SectionView
    name: string
    logo: MediaView | null
    image: MediaView | null
    phone: { display: string; href: string | null }
    email: string
    website: { label: string; href: string }
  }
  faq: {
    section: SectionView
    items: { id: number; question: string; answer: DefaultTypedEditorState | null }[]
  }
}

export const CONTACT_TAGS = [
  'global_contact-page',
  'global_site-settings',
  'collection_faqs',
  'collection_businesses',
  'collection_media',
]

export const PLATFORM_NAMES: Record<SocialPlatform, string> = {
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
  instagram: 'Instagram',
}

async function loadContact(draft: boolean): Promise<ContactData> {
  const payload = await getPayload({ config })
  const access = { draft, overrideAccess: draft } as const
  const allowUnclear = unclearedAllowed(draft)
  const show = (value: unknown, where: string): MediaView | null => {
    const view = mediaView(value)
    return mayShow(view, allowUnclear, where) ? view : null
  }

  const [page, settings, faqs, hotel] = await Promise.all([
    payload.findGlobal({ slug: 'contact-page', depth: 1, ...access }),
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
    payload.find({
      collection: 'faqs',
      depth: 0,
      limit: 50,
      pagination: false,
      sort: 'order',
      where: { page: { equals: 'contact' } },
    }),
    payload.find({
      collection: 'businesses',
      depth: 2,
      limit: 1,
      pagination: false,
      where: { kind: { equals: 'hospitality' } },
      ...access,
    }),
  ])

  const florid = settings.florid
  const socials = (settings.socials ?? [])
    .filter((s) => s.url)
    .map((s) => ({ platform: s.platform as SocialPlatform, url: safeHref(s.url) }))
  const urlOf = (platform: SocialPlatform) => socials.find((s) => s.platform === platform)?.url

  const hotelDoc = hotel.docs[0]
  const hotelPhotos = (hotelDoc?.hero?.photos ?? []) as { photo?: unknown }[]

  return {
    seo: seoView(page.meta),
    hero: {
      title: text(page.hero?.title),
      titleAccent: text(page.hero?.titleAccent),
      lead: text(page.hero?.lead),
    },
    quick: {
      callLabel: text(page.quickCards?.callLabel),
      emailLabel: text(page.quickCards?.emailLabel),
      visitLabel: text(page.quickCards?.visitLabel),
      directionsLabel: text(page.quickCards?.directionsLabel),
    },
    form: sectionView(page.form),
    guidance: (page.guidance ?? []).map((row) => ({
      business: row.business,
      text: text(row.text),
      subject: text(row.subject),
      placeholder: text(row.messagePlaceholder),
    })),
    successMessage: text(page.successMessage),
    errorMessage: text(page.errorMessage),
    office: {
      companyName: settings.companyName,
      addressLines: settings.addressLines
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      locationLine: settings.locationLine,
      phone: { display: settings.phoneDisplay, href: telHref(settings.phoneHref) },
      email: settings.email,
      hours: text(settings.officeHours),
      whatsapp: settings.whatsapp ? telHref(settings.whatsapp) : null,
      directionsUrl: settings.directionsUrl ? safeHref(settings.directionsUrl) : null,
    },
    social: {
      section: sectionView(page.social),
      cards: (page.socialCards ?? [])
        .map((card) => {
          const platform = card.platform as SocialPlatform
          const url = urlOf(platform)
          return url ? { platform, label: text(card.handle), text: text(card.text), url } : null
        })
        .filter((card): card is NonNullable<typeof card> => card !== null),
      links: socials,
    },
    hotel: {
      section: sectionView(page.hotel),
      name: hotelDoc?.name ?? florid.title,
      logo: show(hotelDoc?.logoLight ?? hotelDoc?.logoDark, 'contact hotel logo'),
      image: show(hotelPhotos[0]?.photo, 'contact hotel photo'),
      phone: { display: florid.phoneDisplay, href: telHref(florid.phoneHref) },
      email: florid.email,
      website: { label: florid.websiteLabel, href: safeHref(florid.websiteUrl) },
    },
    faq: {
      section: sectionView(page.faq),
      items: faqs.docs.map((doc) => ({
        id: doc.id,
        question: doc.question,
        answer: (doc.answer as DefaultTypedEditorState | null) ?? null,
      })),
    },
  }
}

const cached = unstable_cache(() => loadContact(false), ['page-contact'], { tags: CONTACT_TAGS })

export const getContactData = (draft = false): Promise<ContactData> =>
  draft ? loadContact(true) : cached()
