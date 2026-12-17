import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import { fillRoomCounts, roomTotals } from '@/lib/hotel-rooms'
import { telHref } from '@/lib/phone'
import { reviewMeta, visibleReviews } from '@/lib/reviews'
import { safeHref } from '@/lib/href'
import { slugify } from '@/lib/slug'
import { getSiteChrome } from '@/lib/site'

import {
  type OtherBusiness,
  type PersonView,
  type SectionCopy,
  buildOthers,
  buildPerson,
  list,
  mayShow,
  sectionByKey,
  text,
  unclearedAllowed,
} from './common'
import { type LinkView, type MediaView, type SeoView, linkView, mediaView, seoView } from './shared'

export const HOTEL_TAGS = [
  'collection_businesses',
  'collection_media',
  'collection_people',
  'collection_rooms',
  'collection_facilities',
  'collection_differentiators',
  'collection_experiences',
  'collection_packages',
  'collection_reviews',
  'collection_kalam-places',
  'collection_kalam-distances',
  'global_site-settings',
  'global_navigation',
]

export type RoomView = {
  key: string
  name: string
  where: string
  strap: string
  description: string
  highlights: string[]
  idealFor: string
  suitableFor: string[]
  /** Every photo the room has (any number). */
  photos: MediaView[]
}
export type ExperienceView = {
  key: string
  name: string
  heading: string
  description: string
  points: string[]
  images: MediaView[]
}
export type PackageView = {
  key: string
  name: string
  summary: string
  icon: string
  bullets: string[]
  enquire: boolean
}
export type ReviewView = { id: number; quote: string; name: string; meta: string }
export type PlaceView = { key: string; name: string; description: string; image: MediaView }
export type DistanceView = { key: string; place: string; km: number; minutes: number }
export type ContactView = {
  phone: { display: string; href: string | null }
  email: { address: string; href: string }
  website: { label: string; href: string }
  directions: { label: string; href: string; address: string } | null
}

export type HotelPageData = {
  slug: 'hospitality'
  name: string
  seo: SeoView
  logoOnDark: MediaView | null
  hero: {
    titleLine1: string
    titleLine2: string
    lead: string
    primary: LinkView | null
    secondary: LinkView | null
    /** The big background photo first, then none or more others. */
    photos: MediaView[]
  }
  story: { section: SectionCopy; body: DefaultTypedEditorState | null; aim: string } | null
  different: {
    section: SectionCopy
    items: { icon: string; title: string; text: string }[]
  } | null
  stay: { section: SectionCopy; rooms: RoomView[]; included: string[] } | null
  facilities: {
    section: SectionCopy
    items: { icon: string; name: string; caption: string }[]
  } | null
  experiences: { section: SectionCopy; items: ExperienceView[] } | null
  kalam: {
    section: SectionCopy
    places: PlaceView[]
    distances: DistanceView[]
    heading: string
    intro: string
    source: string
    note: string
  } | null
  power: {
    heading: string
    eyebrow: string
    lead: string
    text: DefaultTypedEditorState | null
    image: { media: MediaView; caption: string } | null
  } | null
  packages: { section: SectionCopy; items: PackageView[] } | null
  reviews: { section: SectionCopy; items: ReviewView[]; image: MediaView | null } | null
  team: {
    section: SectionCopy
    head: PersonView | null
    photo: { media: MediaView; caption: string } | null
  } | null
  visit: {
    section: SectionCopy
    note: string
    intro: string
    contact: ContactView
    formHeading: string
    roomOptions: { key: string; name: string }[]
    packageOptions: { key: string; name: string }[]
  }
  others: { section: SectionCopy; items: OtherBusiness[] }
  nav: { id: string; label: string }[]
}

async function loadHotelPage(draft: boolean): Promise<HotelPageData | null> {
  const payload = await getPayload({ config })
  const access = { draft, overrideAccess: draft } as const
  const allowUnclear = unclearedAllowed(draft)
  const show = (value: unknown, where: string): MediaView | null => {
    const view = mediaView(value)
    return mayShow(view, allowUnclear, where) ? view : null
  }
  const ordered = { depth: 2, limit: 200, pagination: false, sort: 'order' } as const

  const found = await payload.find({
    collection: 'businesses',
    depth: 2,
    limit: 1,
    pagination: false,
    where: { kind: { equals: 'hospitality' } },
    ...access,
  })
  const b = found.docs[0]
  if (!b) return null

  const [
    all,
    rooms,
    facilities,
    differentiators,
    experiences,
    packages,
    reviews,
    places,
    distances,
    chrome,
  ] = await Promise.all([
    payload.find({
      collection: 'businesses',
      depth: 1,
      limit: 20,
      pagination: false,
      sort: 'order',
      ...access,
    }),
    payload.find({ collection: 'rooms', ...ordered }),
    payload.find({ collection: 'facilities', ...ordered }),
    payload.find({ collection: 'differentiators', ...ordered }),
    payload.find({ collection: 'experiences', ...ordered }),
    payload.find({ collection: 'packages', ...ordered }),
    // Only reviews with recorded consent, and only published ones on the live site.
    payload.find({
      collection: 'reviews',
      ...ordered,
      where: { consentGiven: { equals: true } },
      ...access,
    }),
    payload.find({ collection: 'kalam-places', ...ordered }),
    payload.find({
      collection: 'kalam-distances',
      depth: 0,
      limit: 200,
      pagination: false,
      sort: 'km',
    }),
    getSiteChrome(),
  ])

  const hotel = b.hotel ?? {}
  const sec = (key: string, fill?: (value: string) => string) =>
    sectionByKey(b.sections, key, show, fill)

  // ---- rooms -------------------------------------------------------------------------------------
  const roomViews: RoomView[] = rooms.docs.map((room) => ({
    key: room.slug,
    name: room.name,
    where: text(room.location),
    strap: text(room.strap),
    description: room.description,
    highlights: list(room.highlights),
    idealFor: text(room.idealFor),
    suitableFor: (room.suitableFor ?? []) as string[],
    photos: (room.photos ?? [])
      .map((row) => show(row.photo, `room ${room.name}`))
      .filter((m): m is MediaView => m !== null),
  }))
  const totals = roomTotals(
    rooms.docs.map((room) => ({
      kind: room.kind === 'hut' ? 'hut' : 'room',
      count: typeof room.count === 'number' ? room.count : null,
    })),
  )
  const fillCounts = (value: string) => fillRoomCounts(value, totals)

  // ---- sections ----------------------------------------------------------------------------------
  const story = sec('story')
  const different = sec('different')
  const stay = sec('stay', fillCounts)
  const facilitiesCopy = sec('facilities')
  const experiencesCopy = sec('experiences')
  const kalam = sec('kalam')
  const power = sec('power')
  const packagesCopy = sec('packages')
  const reviewsCopy = sec('reviews')
  const team = sec('team')
  const visit = sec('visit')
  const othersCopy = sec('others')

  const reviewItems = visibleReviews(
    reviews.docs.map((review) => ({
      id: review.id,
      quote: review.quote,
      name: review.name,
      role: review.role,
      source: review.source,
      reviewDate: review.reviewDate,
      consentGiven: review.consentGiven,
      _status: draft ? undefined : review._status,
    })),
  )

  const head = buildPerson(b.head, true, show)
  const florid = chrome.florid
  const settingsPhone = telHref(florid.phoneHref)
  const contact: ContactView = {
    phone: { display: florid.phoneDisplay, href: settingsPhone },
    email: { address: florid.email, href: `mailto:${florid.email}` },
    website: { label: florid.websiteLabel, href: safeHref(florid.websiteUrl) },
    directions: hotel.mapsUrl
      ? {
          label: 'Address',
          href: safeHref(hotel.mapsUrl),
          address: text(hotel.address),
        }
      : null,
  }

  const view: HotelPageData = {
    slug: 'hospitality',
    name: b.name,
    seo: seoView(b.meta),
    logoOnDark: mediaView(b.logoDark) ?? mediaView(b.logoLight),
    hero: {
      titleLine1: text(b.hero?.titleLine1),
      titleLine2: text(b.hero?.titleLine2),
      lead: text(b.hero?.lead),
      primary: linkView(b.hero?.primaryButton),
      secondary: linkView(b.hero?.secondaryButton),
      photos: (b.hero?.photos ?? [])
        .map((row) => show(row.photo, 'hotel hero'))
        .filter((m): m is MediaView => m !== null),
    },
    story:
      hotel.story || story.images.length > 0 || text(hotel.aim)
        ? {
            section: story,
            body: (hotel.story as DefaultTypedEditorState | null | undefined) ?? null,
            aim: text(hotel.aim),
          }
        : null,
    different:
      differentiators.docs.length > 0
        ? {
            section: different,
            items: differentiators.docs.map((d) => ({
              icon: d.icon,
              title: d.title,
              text: d.text,
            })),
          }
        : null,
    stay:
      roomViews.length > 0
        ? { section: stay, rooms: roomViews, included: list(hotel.included) }
        : null,
    facilities:
      facilities.docs.length > 0
        ? {
            section: facilitiesCopy,
            items: facilities.docs.map((f) => ({
              icon: f.icon,
              name: f.name,
              caption: text(f.caption),
            })),
          }
        : null,
    experiences:
      experiences.docs.length > 0
        ? {
            section: experiencesCopy,
            items: experiences.docs.map((x) => ({
              key: String(x.id),
              name: x.name,
              heading: text(x.heading),
              description: x.description,
              points: list(x.points),
              images: (x.images ?? [])
                .map((row) => show(row.image, `experience ${x.name}`))
                .filter((m): m is MediaView => m !== null),
            })),
          }
        : null,
    kalam:
      places.docs.length > 0 || distances.docs.length > 0
        ? {
            section: kalam,
            places: places.docs
              .map((p): PlaceView | null => {
                const image = show(p.image, `place ${p.name}`)
                return image
                  ? { key: String(p.id), name: p.name, description: text(p.description), image }
                  : null
              })
              .filter((p): p is PlaceView => p !== null),
            distances: distances.docs.map((d) => ({
              key: String(d.id),
              place: d.place,
              km: d.km,
              minutes: d.minutes,
            })),
            // The prototype keeps the lead of this block and the note under the rows as two paragraphs.
            heading: text(hotel.distanceHeading),
            intro: kalam.paragraphs[0] ?? '',
            source: text(hotel.distanceSource),
            note: text(hotel.distanceNote) || (kalam.paragraphs[1] ?? ''),
          }
        : null,
    power:
      text(hotel.solarTitle) || power.heading
        ? {
            eyebrow: power.eyebrow,
            heading: text(hotel.solarTitle) || power.heading,
            lead: power.lead,
            text: (hotel.solarText as DefaultTypedEditorState | null | undefined) ?? null,
            image: power.images[0]
              ? { media: power.images[0].image, caption: power.images[0].caption }
              : null,
          }
        : null,
    packages:
      packages.docs.length > 0
        ? {
            section: packagesCopy,
            items: packages.docs.map((p) => ({
              key: slugify(p.name) || String(p.id),
              name: p.name,
              summary: text(p.summary),
              icon: text(p.icon),
              bullets: list(p.bullets),
              enquire: p.enquire !== false,
            })),
          }
        : null,
    reviews:
      reviewItems.length > 0
        ? {
            section: reviewsCopy,
            image: reviewsCopy.images[0]?.image ?? null,
            items: reviewItems.map((r) => ({
              id: r.id,
              quote: r.quote,
              name: r.name,
              meta: reviewMeta(r),
            })),
          }
        : null,
    team:
      head || team.images.length > 0
        ? {
            section: team,
            head: head ? { ...head, bio: head.bio || team.paragraphs[0] || '' } : null,
            photo: team.images[0]
              ? { media: team.images[0].image, caption: team.images[0].caption }
              : null,
          }
        : null,
    visit: {
      section: visit,
      note: visit.paragraphs[0] ?? '',
      intro: text(hotel.visitIntro) || visit.lead,
      contact,
      formHeading: text(hotel.enquiryHeading),
      roomOptions: roomViews.map((r) => ({ key: r.key, name: r.name })),
      packageOptions: packages.docs
        .filter((p) => p.enquire !== false)
        .map((p) => ({ key: slugify(p.name) || String(p.id), name: p.name })),
    },
    others: { section: othersCopy, items: buildOthers(all.docs, b.id) },
    nav: [],
  }

  view.nav = [
    view.story && { id: 'story', label: story.eyebrow || story.heading },
    view.different && { id: 'different', label: different.eyebrow || different.heading },
    view.stay && { id: 'stay', label: stay.eyebrow || stay.heading },
    view.facilities && {
      id: 'facilities',
      label: facilitiesCopy.eyebrow || facilitiesCopy.heading,
    },
    view.experiences && {
      id: 'experiences',
      label: experiencesCopy.eyebrow || experiencesCopy.heading,
    },
    view.kalam && { id: 'kalam', label: kalam.eyebrow || kalam.heading },
    view.power && { id: 'power', label: power.eyebrow || power.heading },
    view.packages && { id: 'packages', label: packagesCopy.eyebrow || packagesCopy.heading },
    view.reviews && { id: 'reviews', label: reviewsCopy.eyebrow || reviewsCopy.heading },
    view.team && { id: 'team', label: team.eyebrow || team.heading },
    { id: 'visit', label: visit.eyebrow || visit.heading },
  ].filter((item): item is { id: string; label: string } => Boolean(item && item.label))

  return view
}

const cached = unstable_cache(() => loadHotelPage(false), ['page-hotel'], { tags: HOTEL_TAGS })

/** The data for the Florid Hotel page. Draft mode reads drafts and is never cached. */
export const getHotelPage = (draft = false): Promise<HotelPageData | null> =>
  draft ? loadHotelPage(true) : cached()
