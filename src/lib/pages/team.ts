import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import { type FigureView, resolveFigure, statMap } from '@/lib/figures'
import { type Dot, type TeamTotals, buildTeamTotals } from '@/lib/team'

import { mayShow, text, unclearedAllowed } from './common'
import {
  type LinkView,
  type MediaView,
  type SectionView,
  type SeoView,
  businessView,
  linkView,
  mediaView,
  populated,
  sectionView,
  seoView,
} from './shared'

export type TeamMember = { id: number; name: string; title: string; photo: MediaView | null }

export type TeamUnit = {
  slug: string
  name: string
  shortName: string
  group: 'biz' | 'corp'
  color: string
  description: string
  /** A logo for the gear badge, or null (then the unit's own icon is used). */
  logo: MediaView | null
  head: TeamMember | null
  headTitle: string
  members: TeamMember[]
  staffCount: number
  staffLabel: string
  /** Head, named members and unnamed staff. */
  size: number
}

export type TeamData = {
  seo: SeoView
  hero: { title: string; titleAccent: string; lead: string; figures: FigureView[] }
  leadership: SectionView
  director: TeamMember | null
  ceo: TeamMember | null
  units: TeamUnit[]
  organogram: SectionView
  everyone: SectionView
  totals: { total: number; leaders: number; dots: Dot[] }
  join: { heading: string; text: string; button: LinkView | null }
}

export const TEAM_TAGS = [
  'global_team-page',
  'global_stats',
  'collection_units',
  'collection_people',
  'collection_businesses',
  'collection_media',
]

const DEFAULT_COLOUR = 'var(--orange)'

async function loadTeam(draft: boolean): Promise<TeamData> {
  const payload = await getPayload({ config })
  const access = { draft, overrideAccess: draft } as const
  const allowUnclear = unclearedAllowed(draft)
  const show = (value: unknown, where: string): MediaView | null => {
    const view = mediaView(value)
    return mayShow(view, allowUnclear, where) ? view : null
  }

  const [page, stats, unitDocs, peopleDocs] = await Promise.all([
    payload.findGlobal({ slug: 'team-page', depth: 1, ...access }),
    payload.findGlobal({ slug: 'stats', depth: 0 }),
    payload.find({
      collection: 'units',
      depth: 2,
      limit: 50,
      pagination: false,
      sort: 'order',
      overrideAccess: draft,
    }),
    payload.find({
      collection: 'people',
      depth: 1,
      limit: 1000,
      pagination: false,
      sort: 'order',
      ...access,
    }),
  ])

  const member = (value: unknown): TeamMember | null => {
    const p = populated<{
      id: number
      name: string
      title?: string | null
      photo?: unknown
      consentToPublish?: boolean | null
    }>(value)
    if (!p) return null
    return {
      id: p.id,
      name: p.name,
      title: text(p.title),
      // A photo is shown only with the person's recorded consent.
      photo: p.consentToPublish ? show(p.photo, `person ${p.name}`) : null,
    }
  }

  const people = peopleDocs.docs
  const idOf = (value: unknown): number | null =>
    typeof value === 'number' ? value : (populated<{ id: number }>(value)?.id ?? null)

  const units = unitDocs.docs.map((u) => {
    const business = businessView(u.business)
    const logo = show(u.logo, `unit ${u.name}`) ?? business?.logo ?? null
    return { doc: u, logo }
  })

  const totals: TeamTotals = buildTeamTotals({
    units: units.map(({ doc }) => ({
      id: doc.id,
      slug: doc.slug,
      group: doc.group,
      headId: idOf(doc.head),
      staffCount: doc.staffCount ?? 0,
    })),
    people: people.map((p) => ({
      id: p.id,
      name: p.name,
      title: text(p.title),
      unitIds: ((p.units ?? []) as unknown[]).map(idOf).filter((id): id is number => id !== null),
    })),
    directorId: idOf(page.director),
    ceoId: idOf(page.ceo),
  })

  const teamUnits: TeamUnit[] = units.map(({ doc, logo }, index) => {
    const stat = totals.units[index]
    return {
      slug: doc.slug,
      name: doc.name,
      shortName: doc.shortName,
      group: doc.group,
      color: doc.accentColour || DEFAULT_COLOUR,
      description: text(doc.description),
      logo,
      head: member(doc.head),
      headTitle: text(doc.headTitle),
      members: (stat?.memberIds ?? [])
        .map((id) => people.find((p) => p.id === id))
        .map((p) => (p ? member(p) : null))
        .filter((m): m is TeamMember => m !== null),
      staffCount: stat?.staffCount ?? 0,
      staffLabel: text(doc.staffLabel),
      size: stat?.size ?? 0,
    }
  })

  // The leader and unit counts follow the data; the headcount stays the one figure CEMS confirms (D7).
  const computed = {
    'team-leaders': String(totals.leaders),
    'team-units': String(teamUnits.length),
  }
  const figures = statMap(stats.items)

  return {
    seo: seoView(page.meta),
    hero: {
      title: text(page.hero?.title),
      titleAccent: text(page.hero?.titleAccent),
      lead: text(page.hero?.lead),
      figures: (page.figures ?? [])
        .map((row) => resolveFigure(row.figure, figures, computed))
        .filter((f): f is FigureView => f !== null),
    },
    leadership: sectionView(page.leadership),
    director: member(page.director),
    ceo: member(page.ceo),
    units: teamUnits,
    organogram: sectionView(page.organogram),
    everyone: sectionView(page.everyone),
    totals: { total: totals.total, leaders: totals.leaders, dots: totals.dots },
    join: {
      heading: text(page.join?.heading),
      text: text(page.join?.text),
      button: linkView(page.join?.button),
    },
  }
}

const cachedTeam = unstable_cache(() => loadTeam(false), ['page-team'], { tags: TEAM_TAGS })

export const getTeamData = (draft = false): Promise<TeamData> =>
  draft ? loadTeam(true) : cachedTeam()
