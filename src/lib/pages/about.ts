import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import { type FigureView, resolveFigure, statMap } from '@/lib/figures'
import type { MapDistrict, MapGroup, MapLocation } from '@/lib/map'

import {
  type BusinessView,
  type LinkView,
  type SdgView,
  type SectionView,
  type SeoView,
  type ValueView,
  businessView,
  fillTokens,
  linkView,
  populated,
  sdgView,
  sectionView,
  seoView,
} from './shared'

export type MilestoneView = {
  id: number
  year: string
  title: string
  text: string
  tag: string
  major: boolean
}

export type ImpactFigureView = FigureView & { business: { name: string; shortName: string } | null }

export type SdgContributionView = {
  sdg: SdgView
  text: string
  business: BusinessView | null
}

export type MapData = {
  districts: MapDistrict[]
  locations: MapLocation[]
  groups: MapGroup[]
}

export type AboutData = {
  seo: SeoView
  hero: { title: string; titleAccent: string; lead: string; figures: FigureView[] }
  who: {
    eyebrow: string
    heading: string
    intro: string
    paragraphs: string[]
    visionHeading: string
    vision: string
    missionHeading: string
    missionIntro: string
    mission: string[]
  }
  values: { section: SectionView; items: ValueView[] }
  businesses: { section: SectionView; items: BusinessView[] }
  journey: { section: SectionView; items: MilestoneView[] }
  outreach: { section: SectionView; map: MapData; areas: number }
  impact: {
    section: SectionView
    figures: ImpactFigureView[]
    contributions: SdgContributionView[]
    defaultSdg: number | null
  }
  cta: { heading: string; text: string; button: LinkView | null }
}

export const ABOUT_TAGS = [
  'global_about',
  'global_stats',
  'collection_businesses',
  'collection_milestones',
  'collection_locations',
  'collection_districts',
  'collection_sdgs',
  'collection_media',
]

export const PROVINCE_LABELS: Record<string, string> = {
  kp: 'Khyber Pakhtunkhwa',
  pj: 'Punjab',
  bl: 'Balochistan',
  sd: 'Sindh',
  ajk: 'Azad Jammu and Kashmir',
  gb: 'Gilgit-Baltistan',
  ict: 'Islamabad Capital Territory',
}

type DistrictDoc = {
  code: string
  name: string
  province: string
  centroidX: number
  centroidY: number
  path: string
}

/** Outlines for the map. A district with no outline fails here (build time), never in the browser. */
export function mapDistricts(docs: readonly DistrictDoc[]): MapDistrict[] {
  return docs.map((d) => {
    if (!d.path.trim()) throw new Error(`District "${d.code}" has no outline.`)
    return {
      id: d.code,
      name: d.name,
      province: d.province,
      cx: d.centroidX,
      cy: d.centroidY,
      d: d.path,
    }
  })
}

/**
 * Districts and the outreach locations drawn on the map. Everything comes from the database on the
 * server; the browser never fetches a map file. A location that names a district without an
 * outline fails loudly here, at render or build time, not as a crash in the browser.
 */
export function buildMapData(args: {
  districts: {
    id: number
    code: string
    name: string
    province: string
    centroidX: number
    centroidY: number
    path: string
  }[]
  locations: {
    id: number
    name: string
    province?: string | null
    abroad?: boolean | null
    districts?: unknown[] | null
    highlights?: { text: string }[] | null
  }[]
  provinceSummaries: { province: string; summary: string }[]
}): MapData {
  const districts = mapDistricts(args.districts)
  const known = new Set(districts.map((d) => d.id))
  const idByRecord = new Map(args.districts.map((d) => [d.id, d.code]))

  const locations: MapLocation[] = args.locations.map((l) => {
    const districtIds = (l.districts ?? [])
      .map((d) => {
        const doc = populated<{ code: string }>(d)
        return doc?.code ?? idByRecord.get(d as number)
      })
      .filter((code): code is string => Boolean(code))
    for (const code of districtIds) {
      if (!known.has(code))
        throw new Error(`Location "${l.name}" names unknown district "${code}".`)
    }
    return {
      id: String(l.id),
      name: l.name,
      groups: l.province ? [l.province] : [],
      place: l.province ? PROVINCE_LABELS[l.province] : undefined,
      districtIds,
      highlights: (l.highlights ?? []).map((h) => h.text),
    }
  })

  // Chips follow the order editors gave the province summaries, then any other province in use.
  const summaryOf = new Map(args.provinceSummaries.map((s) => [s.province, s.summary]))
  const used = new Set(locations.flatMap((l) => l.groups))
  const order = [
    ...args.provinceSummaries.map((s) => s.province),
    ...[...used].filter((p) => !summaryOf.has(p)),
  ].filter((key, index, all) => used.has(key) && all.indexOf(key) === index)
  const groups: MapGroup[] = order.map((key) => ({
    key,
    label: PROVINCE_LABELS[key] ?? key,
    summary: summaryOf.get(key),
  }))

  return { districts, locations, groups }
}

async function loadAbout(draft: boolean): Promise<AboutData> {
  const payload = await getPayload({ config })
  const access = { draft, overrideAccess: draft } as const

  const [about, stats, businesses, milestones, locations, districts] = await Promise.all([
    payload.findGlobal({ slug: 'about', depth: 2, ...access }),
    payload.findGlobal({ slug: 'stats', depth: 0 }),
    payload.find({
      collection: 'businesses',
      depth: 1,
      limit: 20,
      pagination: false,
      sort: 'order',
      ...access,
    }),
    payload.find({
      collection: 'milestones',
      depth: 1,
      limit: 100,
      pagination: false,
      sort: ['sortYear', 'sortMonth'],
      where: { showOnAbout: { equals: true } },
    }),
    payload.find({
      collection: 'locations',
      depth: 0,
      limit: 200,
      pagination: false,
      sort: 'order',
      where: { outreach: { equals: true } },
    }),
    payload.find({
      collection: 'districts',
      depth: 0,
      limit: 500,
      pagination: false,
      sort: 'name',
    }),
  ])

  const businessViews = businesses.docs
    .map(businessView)
    .filter((b): b is BusinessView => b !== null)
  const businessById = new Map(businessViews.map((b) => [b.id, b]))
  const businessOf = (value: unknown): BusinessView | null => {
    const doc = populated<{ id: number }>(value)
    return businessById.get(doc ? doc.id : (value as number)) ?? null
  }

  const map = buildMapData({
    districts: districts.docs,
    locations: locations.docs,
    provinceSummaries: (about.provinces ?? []).map((p) => ({
      province: p.province,
      summary: p.summary,
    })),
  })
  const areas = map.locations.length

  const figures = statMap(stats.items)
  // The number of outreach areas is counted, never typed.
  const computed = { 'outreach-areas': String(areas) }
  const figure = (ref: Parameters<typeof resolveFigure>[0]) => resolveFigure(ref, figures, computed)

  const outreach = sectionView(about.outreach)

  return {
    seo: seoView(about.meta),
    hero: {
      title: about.hero?.title ?? '',
      titleAccent: about.hero?.titleAccent ?? '',
      lead: about.hero?.lead ?? '',
      figures: (about.figures ?? [])
        .map((row) => figure(row.figure))
        .filter((f): f is FigureView => f !== null),
    },
    who: {
      eyebrow: about.who?.eyebrow ?? '',
      heading: about.who?.heading ?? '',
      intro: about.who?.intro ?? '',
      paragraphs: (about.who?.paragraphs ?? []).map((p) => p.text),
      visionHeading: about.who?.visionHeading ?? '',
      vision: about.who?.vision ?? '',
      missionHeading: about.who?.missionHeading ?? '',
      missionIntro: about.who?.missionIntro ?? '',
      mission: (about.who?.mission ?? []).map((m) => m.text),
    },
    values: {
      section: sectionView(about.valuesSection),
      items: (about.values ?? []).map((v) => ({
        icon: v.icon ?? '',
        title: v.title,
        text: v.text,
        example: v.example ?? '',
      })),
    },
    businesses: { section: sectionView(about.businesses), items: businessViews },
    journey: {
      section: sectionView(about.journey),
      items: milestones.docs.map((m) => ({
        id: m.id,
        year: m.year,
        title: m.title,
        text: m.text,
        // The label above a milestone is the business that did it; a free tag is the fallback.
        tag: populated<{ shortName?: string }>(m.business)?.shortName ?? m.tag ?? '',
        major: Boolean(m.major),
      })),
    },
    outreach: {
      section: { ...outreach, lead: fillTokens(outreach.lead, { areas }) },
      map,
      areas,
    },
    impact: {
      section: sectionView(about.impactSection),
      figures: (about.impact ?? [])
        .map((row): ImpactFigureView | null => {
          const f = figure(row.figure)
          if (!f) return null
          const business = businessOf(row.business)
          return {
            ...f,
            business: business ? { name: business.name, shortName: business.shortName } : null,
          }
        })
        .filter((f): f is ImpactFigureView => f !== null),
      contributions: (about.sdgContributions ?? [])
        .map((c): SdgContributionView | null => {
          const sdg = sdgView(c.sdg)
          return sdg ? { sdg, text: c.text, business: businessOf(c.business) } : null
        })
        .filter((c): c is SdgContributionView => c !== null),
      defaultSdg: populated<{ number: number }>(about.defaultSdg)?.number ?? null,
    },
    cta: {
      heading: about.cta?.heading ?? '',
      text: about.cta?.text ?? '',
      button: linkView(about.cta?.button),
    },
  }
}

const cachedAbout = unstable_cache(() => loadAbout(false), ['page-about'], { tags: ABOUT_TAGS })

export const getAboutData = (draft = false): Promise<AboutData> =>
  draft ? loadAbout(true) : cachedAbout()
