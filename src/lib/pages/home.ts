import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import config from '@payload-config'

import { type FigureView, resolveFigure, statMap } from '@/lib/figures'

import {
  type BusinessView,
  type LinkView,
  type MediaView,
  type SdgView,
  type SectionView,
  type SeoView,
  type ValueView,
  businessView,
  linkView,
  mediaView,
  populated,
  sdgView,
  sectionView,
  seoView,
} from './shared'

export type SlideView = { id: string; image: MediaView; title: string; caption: string }

export type FeaturedProjectView = {
  id: number
  href: string
  variant: 'stat' | 'image' | 'text'
  kicker: string
  title: string
  text: string
  bigStat: { value: string; label: string } | null
  image: MediaView | null
  facts: { value: string; label: string }[]
}

export type RecognitionView = {
  id: number
  title: string
  issuerKey: string
  issuerLabel: string
  period: string
  description: string
  image: MediaView
}

export type VentureView = { id: string; title: string; text: string; business: BusinessView }

export type ClientView = {
  id: number
  name: string
  logo: MediaView | null
  wide: boolean
}

export type HomeData = {
  seo: SeoView
  hero: {
    eyebrow: string
    title: string
    titleAccent: string
    lead: string
    primary: LinkView | null
    secondary: LinkView | null
  }
  slides: SlideView[]
  businesses: { section: SectionView; items: BusinessView[] }
  numbers: { heading: string; figures: FigureView[] }
  who: {
    section: SectionView
    image: MediaView | null
    link: LinkView | null
    values: ValueView[]
  }
  projects: { section: SectionView; items: FeaturedProjectView[]; button: LinkView | null }
  spotlight: {
    eyebrow: string
    heading: string
    text: string
    image: MediaView | null
    figures: FigureView[]
    button: LinkView | null
  }
  ventures: { section: SectionView; items: VentureView[] }
  recognition: {
    section: SectionView
    issuers: { key: string; label: string; count: number }[]
    items: RecognitionView[]
  }
  clients: { section: SectionView; items: ClientView[] }
  sdgs: { section: SectionView; items: SdgView[] }
  cta: { heading: string; text: string; button: LinkView | null }
}

type Maybe<T> = T | null | undefined

/** Home reads these; a change to any of them must refresh the page (see docs/revalidation.md). */
export const HOME_TAGS = [
  'global_home',
  'global_about',
  'global_stats',
  'collection_businesses',
  'collection_projects',
  'collection_recognitions',
  'collection_issuers',
  'collection_clients',
  'collection_sdgs',
  'collection_media',
]

async function loadHome(draft: boolean): Promise<HomeData> {
  const payload = await getPayload({ config })
  const published: Where = draft ? {} : { _status: { equals: 'published' } }
  const read = { depth: 2, draft, overrideAccess: draft } as const

  const [home, about, stats, businesses, projects, recognitions, clients, sdgs] = await Promise.all(
    [
      payload.findGlobal({ slug: 'home', ...read }),
      payload.findGlobal({ slug: 'about', depth: 0, draft, overrideAccess: draft }),
      payload.findGlobal({ slug: 'stats', depth: 0 }),
      payload.find({
        collection: 'businesses',
        ...read,
        depth: 1,
        limit: 20,
        pagination: false,
        sort: 'order',
        where: published,
      }),
      payload.find({
        collection: 'projects',
        ...read,
        depth: 2,
        limit: 12,
        pagination: false,
        where: { and: [{ featuredOnHome: { equals: true } }, published] },
      }),
      payload.find({
        collection: 'recognitions',
        ...read,
        depth: 2,
        limit: 100,
        pagination: false,
        sort: 'order',
        where: published,
      }),
      payload.find({
        collection: 'clients',
        depth: 1,
        limit: 200,
        pagination: false,
        sort: 'order',
        where: { showInBanner: { equals: true } },
      }),
      payload.find({
        collection: 'sdgs',
        depth: 1,
        limit: 20,
        pagination: false,
        sort: 'number',
        where: { showOnHome: { equals: true } },
      }),
    ],
  )

  const figures = statMap(stats.items)
  const figureList = (
    rows: Maybe<{ figure?: Maybe<{ stat?: Maybe<string>; label?: Maybe<string> }> }[]>,
  ) =>
    (rows ?? [])
      .map((row) => resolveFigure(row.figure, figures))
      .filter((f): f is FigureView => f !== null)

  const businessViews = businesses.docs
    .map(businessView)
    .filter((b): b is BusinessView => b !== null)

  const projectViews = projects.docs
    .map((p): (FeaturedProjectView & { order: number }) | null => {
      const card = p.homeCard
      const bigStat =
        card?.bigStat?.value && card.bigStat.label
          ? { value: card.bigStat.value, label: card.bigStat.label }
          : null
      const photo = mediaView(populated(p.photos?.[0]?.photo))
      const variant = bigStat ? 'stat' : photo ? 'image' : 'text'
      return {
        id: p.id,
        order: card?.order ?? 100,
        href: `/projects/${p.slug}`,
        variant,
        kicker: card?.kicker ?? '',
        title: card?.title || p.title,
        text: card?.text ?? '',
        bigStat,
        image: variant === 'image' ? photo : null,
        facts: (card?.facts ?? []).map((f) => ({ value: f.value, label: f.label })),
      }
    })
    .filter((p): p is FeaturedProjectView & { order: number } => p !== null)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    .map(({ order: _order, ...rest }) => rest)

  const recognitionViews = recognitions.docs
    .map((r): RecognitionView | null => {
      const issuer = populated<{ key: string; label: string }>(r.issuer)
      const image = mediaView(r.image)
      if (!issuer || !image) return null
      return {
        id: r.id,
        title: r.title,
        issuerKey: issuer.key,
        issuerLabel: issuer.label,
        period: r.period,
        description: r.description ?? '',
        image,
      }
    })
    .filter((r): r is RecognitionView => r !== null)

  const issuers: { key: string; label: string; count: number }[] = []
  for (const r of recognitionViews) {
    const existing = issuers.find((i) => i.key === r.issuerKey)
    if (existing) existing.count += 1
    else issuers.push({ key: r.issuerKey, label: r.issuerLabel, count: 1 })
  }

  const spotlight = home.spotlight
  const valueViews: ValueView[] = (about.values ?? [])
    .filter((v) => v.showOnHome)
    .map((v) => ({
      icon: v.icon ?? '',
      title: v.title,
      text: v.text,
      example: v.example ?? '',
    }))

  return {
    seo: seoView(home.meta),
    hero: {
      eyebrow: home.hero?.eyebrow ?? '',
      title: home.hero?.title ?? '',
      titleAccent: home.hero?.titleAccent ?? '',
      lead: home.hero?.lead ?? '',
      primary: linkView(home.hero?.primaryButton),
      secondary: linkView(home.hero?.secondaryButton),
    },
    slides: (home.slides ?? [])
      .map((slide, index): SlideView | null => {
        const image = mediaView(slide.image)
        return image
          ? {
              id: slide.id ?? String(index),
              image,
              title: slide.title,
              caption: slide.caption ?? '',
            }
          : null
      })
      .filter((s): s is SlideView => s !== null),
    businesses: { section: sectionView(home.businesses), items: businessViews },
    numbers: {
      heading: home.numbersHeading?.heading ?? '',
      figures: figureList(home.figures),
    },
    who: {
      section: sectionView(home.who),
      image: mediaView(home.whoImage),
      link: linkView(home.whoLink),
      values: valueViews,
    },
    projects: {
      section: sectionView(home.projects),
      items: projectViews,
      button: linkView(home.projects?.button),
    },
    spotlight: {
      eyebrow: spotlight?.eyebrow ?? '',
      heading: spotlight?.heading ?? '',
      text: spotlight?.text ?? '',
      image: mediaView(spotlight?.image),
      figures: figureList(spotlight?.figures),
      button: linkView(spotlight?.button),
    },
    ventures: {
      section: sectionView(home.ventures),
      items: (home.ventures?.items ?? [])
        .map((item, index): VentureView | null => {
          const business = businessView(item.business)
          return business
            ? {
                id: item.id ?? String(index),
                title: item.title || business.name,
                text: item.text ?? '',
                business,
              }
            : null
        })
        .filter((v): v is VentureView => v !== null),
    },
    recognition: { section: sectionView(home.recognition), issuers, items: recognitionViews },
    clients: {
      section: sectionView(home.clients),
      items: clients.docs.map((c) => ({
        id: c.id,
        name: c.name,
        logo: c.wordmarkOnly ? null : mediaView(c.logo),
        wide: Boolean(c.wide),
      })),
    },
    sdgs: {
      section: sectionView(home.sdgs),
      items: sdgs.docs.map(sdgView).filter((s): s is SdgView => s !== null),
    },
    cta: {
      heading: home.cta?.heading ?? '',
      text: home.cta?.text ?? '',
      button: linkView(home.cta?.button),
    },
  }
}

const cachedHome = unstable_cache(() => loadHome(false), ['page-home'], { tags: HOME_TAGS })

/** Home page content. Published content is cached and refreshed by tag; a preview reads drafts uncached. */
export const getHomeData = (draft = false): Promise<HomeData> =>
  draft ? loadHome(true) : cachedHome()
