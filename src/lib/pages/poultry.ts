import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import { POULTRY_LABELS as L } from '@/lib/poultry-labels'
import {
  type KwBar,
  birdsPerYear,
  cycleDashes,
  farmTotals,
  kwBars,
  poultryTokens,
  shortFarmName,
  sharePercent,
  startYears,
} from '@/lib/poultry-stats'
import { telHref } from '@/lib/phone'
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
import {
  type LinkView,
  type MediaView,
  type SeoView,
  fillTokens,
  linkView,
  mediaView,
  seoView,
} from './shared'

export const POULTRY_TAGS = [
  'collection_businesses',
  'collection_media',
  'collection_people',
  'collection_farms',
  'collection_biosecurity-zones',
  'collection_environment-items',
  'collection_cycle-steps',
  'global_site-settings',
  'global_navigation',
]

export type StripItem = { key: string; value: string; suffix: string; label: string }
export type ZoneView = {
  key: string
  name: string
  heading: string
  description: string
  checks: string[]
}
export type FarmView = {
  key: string
  name: string
  tag: string
  place: string
  image: MediaView | null
  description: string
  specs: { value: string; label: string }[]
}

export type PoultryPageData = {
  slug: 'poultry'
  name: string
  seo: SeoView
  logo: MediaView | null
  hero: {
    titleLine1: string
    titleLine2: string
    lead: string
    primary: LinkView | null
    secondary: LinkView | null
    photos: MediaView[]
    caption: { title: string; text: string } | null
  }
  strip: StripItem[]
  approach: {
    section: SectionCopy
    pillars: { number: string; title: string; text: string }[]
  } | null
  biosecurity: {
    section: SectionCopy
    zones: ZoneView[]
    between: {
      eyebrow: string
      heading: string
      text: string
      steps: { title: string; text: string }[]
      image: MediaView | null
    }
  } | null
  environment: {
    section: SectionCopy
    items: { icon: string; title: string; text: string }[]
    note: string
  } | null
  farms: {
    section: SectionCopy
    items: FarmView[]
    share: { label: string; items: { name: string; percent: number }[] }
    timeline: { when: string; text: string }[]
  } | null
  cycle: {
    section: SectionCopy
    steps: { timing: string; title: string; text: string }[]
    dashes: number
    note: string
  } | null
  solar: {
    section: SectionCopy
    text: DefaultTypedEditorState | null
    image: MediaView | null
    bars: (KwBar & { note: string })[]
  } | null
  team: {
    section: SectionCopy
    head: PersonView | null
    group: { title: string; role: string; text: string } | null
  } | null
  others: { section: SectionCopy; items: OtherBusiness[] }
  cta: {
    heading: string
    text: string
    email: { label: string; href: string } | null
    phone: { label: string; href: string | null } | null
    form: { href: string }
  }
}

const fmt = (n: number): string => n.toLocaleString('en-US')

async function loadPoultryPage(draft: boolean): Promise<PoultryPageData | null> {
  const payload = await getPayload({ config })
  const access = { draft, overrideAccess: draft } as const
  const allowUnclear = unclearedAllowed(draft)
  const show = (value: unknown, where: string): MediaView | null => {
    const view = mediaView(value)
    return mayShow(view, allowUnclear, where) ? view : null
  }
  const ordered = { depth: 2, limit: 100, pagination: false, sort: 'order' } as const

  const found = await payload.find({
    collection: 'businesses',
    depth: 2,
    limit: 1,
    pagination: false,
    where: { kind: { equals: 'poultry' } },
    ...access,
  })
  const b = found.docs[0]
  if (!b) return null

  const [all, farmDocs, zoneDocs, envDocs, cycleDocs, chrome] = await Promise.all([
    payload.find({
      collection: 'businesses',
      depth: 1,
      limit: 20,
      pagination: false,
      sort: 'order',
      ...access,
    }),
    payload.find({ collection: 'farms', ...ordered }),
    payload.find({ collection: 'biosecurity-zones', ...ordered }),
    payload.find({ collection: 'environment-items', ...ordered }),
    payload.find({ collection: 'cycle-steps', ...ordered }),
    getSiteChrome(),
  ])

  const figures = farmDocs.docs.map((farm) => ({
    name: farm.name,
    sheds: farm.sheds,
    birdsPerFlock: farm.birdsPerFlock,
    flocksPerYear: farm.flocksPerYear,
    solarKw: farm.solarKw ?? null,
    since: farm.since ?? null,
  }))
  const totals = farmTotals(figures)
  const tokens = poultryTokens(figures)
  const fill = (value: string) => fillTokens(value, tokens)
  const farmCopy = b.farm ?? {}
  const sec = (key: string) => sectionByKey(b.sections, key, show, fill)

  // ---- numbers strip: every figure is added up from the farms ------------------------------------
  const labels = farmCopy.stripLabels ?? {}
  const strip: StripItem[] =
    farmDocs.docs.length === 0
      ? []
      : [
          {
            key: 'sheds',
            value: fmt(totals.sheds),
            suffix: '',
            label: text(labels.sheds) || L.stripSheds,
          },
          {
            key: 'farms',
            value: fmt(totals.farms),
            suffix: '',
            label: text(labels.farms) || L.stripFarms,
          },
          {
            key: 'birds',
            value: fmt(totals.birdsPerFlock),
            suffix: '',
            label: text(labels.birdsPerFlock) || L.stripBirdsPerFlock,
          },
          {
            key: 'flocks',
            value:
              totals.flocksPerYear !== null ? fmt(totals.flocksPerYear) : (tokens.flocks ?? ''),
            suffix: '',
            label: text(labels.flocksPerYear) || L.stripFlocksPerYear,
          },
          {
            key: 'birds-year',
            value: fmt(totals.birdsPerYear),
            suffix: '',
            label: text(labels.birdsPerYear) || L.stripBirdsPerYear,
          },
          ...(totals.solarKw > 0
            ? [
                {
                  key: 'solar',
                  value: fmt(Math.round(totals.solarKw * 10) / 10),
                  suffix: 'kW',
                  label: text(labels.solar) || L.stripSolar,
                },
              ]
            : []),
        ]

  // ---- farms -------------------------------------------------------------------------------------
  const farmViews: FarmView[] = farmDocs.docs.map((farm) => {
    const specs: { value: string; label: string }[] = [
      { value: fmt(farm.sheds), label: L.specSheds(farm.sheds) },
      ...(text(farm.shedSizeFt)
        ? [{ value: text(farm.shedSizeFt), label: L.specSize(farm.sheds) }]
        : []),
      { value: fmt(farm.birdsPerFlock), label: L.specBirds },
      { value: fmt(farm.flocksPerYear), label: L.specFlocks },
      { value: fmt(birdsPerYear(farm)), label: L.specBirdsYear },
      ...(farm.solarKw
        ? [
            {
              value: `${fmt(farm.solarKw)} kW`,
              label: text(farm.solarNote)
                ? `${L.specSolar} (${text(farm.solarNote)})`
                : L.specSolar,
            },
          ]
        : []),
    ]
    return {
      key: String(farm.id),
      name: farm.name,
      tag: text(farm.tag),
      place: text(farm.place),
      image: show(farm.image, `farm ${farm.name}`),
      description: text(farm.description),
      specs,
    }
  })
  const years = startYears(figures)
  const timeline = [
    ...years.flatMap((year) =>
      farmDocs.docs
        .filter((farm) => farm.since === year && text(farm.milestone))
        .map((farm) => ({ when: String(year), text: text(farm.milestone) })),
    ),
    ...(text(farmCopy.timelineToday)
      ? [{ when: L.today, text: fill(text(farmCopy.timelineToday)) }]
      : []),
  ]

  // ---- the rest ----------------------------------------------------------------------------------
  const approach = sec('approach')
  const biosecurity = sec('biosecurity')
  const environment = sec('environment')
  const farmsCopy = sec('farms')
  const cycle = sec('cycle')
  const solar = sec('solar')
  const team = sec('team')
  const contactCopy = sec('contact')
  const othersCopy = sec('others')

  const solarBars = kwBars(figures, L.solarTotal).map((bar) => ({
    ...bar,
    note: bar.total
      ? fill(text(farmCopy.solarTotalNote))
      : text(farmDocs.docs.find((farm) => farm.name === bar.label)?.solarNote),
  }))
  const email = text(b.contactEmail) || chrome.email
  const phoneHref = telHref(chrome.phoneHref)
  const head = buildPerson(b.head, true, show)
  const name = b.name

  return {
    slug: 'poultry',
    name,
    seo: seoView(b.meta),
    logo: mediaView(b.logoLight),
    hero: {
      titleLine1: fill(text(b.hero?.titleLine1)),
      titleLine2: fill(text(b.hero?.titleLine2)),
      lead: fill(text(b.hero?.lead)),
      primary: linkView(b.hero?.primaryButton),
      secondary: linkView(b.hero?.secondaryButton),
      photos: (b.hero?.photos ?? [])
        .map((row) => show(row.photo, 'poultry hero'))
        .filter((m): m is MediaView => m !== null),
      caption: text(farmCopy.heroCaptionTitle)
        ? {
            title: fill(text(farmCopy.heroCaptionTitle)),
            text: fill(text(farmCopy.heroCaptionText)),
          }
        : null,
    },
    strip,
    approach:
      approach.heading || (farmCopy.pillars?.length ?? 0) > 0
        ? {
            section: approach,
            pillars: (farmCopy.pillars ?? []).map((p, i) => ({
              number: String(i + 1).padStart(2, '0'),
              title: p.title,
              text: fill(p.text),
            })),
          }
        : null,
    biosecurity:
      zoneDocs.docs.length > 0
        ? {
            section: biosecurity,
            zones: zoneDocs.docs.map((z) => ({
              key: String(z.id),
              name: z.name,
              heading: text(z.heading),
              description: z.description,
              checks: list(z.checks),
            })),
            between: {
              eyebrow: text(farmCopy.betweenEyebrow),
              heading: text(farmCopy.betweenHeading),
              text: biosecurity.paragraphs[0] ?? '',
              steps: list(farmCopy.betweenFlocks).map((line) => {
                const at = line.indexOf(': ')
                return at === -1
                  ? { title: line, text: '' }
                  : { title: line.slice(0, at), text: line.slice(at + 2) }
              }),
              image: biosecurity.images[0]?.image ?? null,
            },
          }
        : null,
    environment:
      envDocs.docs.length > 0
        ? {
            section: environment,
            items: envDocs.docs.map((e) => ({ icon: e.icon, title: e.title, text: e.text })),
            note: environment.paragraphs[0] ?? '',
          }
        : null,
    farms:
      farmViews.length > 0
        ? {
            section: farmsCopy,
            items: farmViews,
            share: {
              label: L.shareOfCapacity,
              items: farmDocs.docs.map((farm) => ({
                name: shortFarmName(farm.name),
                percent: sharePercent(farm.birdsPerFlock, totals.birdsPerFlock),
              })),
            },
            timeline,
          }
        : null,
    cycle:
      cycleDocs.docs.length > 0
        ? {
            section: cycle,
            steps: cycleDocs.docs.map((c) => ({
              timing: text(c.timing),
              title: c.title,
              text: c.text,
            })),
            dashes: cycleDashes(totals.flocksPerYear),
            note: fill(text(farmCopy.cycleNote)),
          }
        : null,
    solar:
      solarBars.length > 0 || solar.heading
        ? {
            section: solar,
            text: (farmCopy.solarText as DefaultTypedEditorState | null | undefined) ?? null,
            image: solar.images[0]?.image ?? null,
            bars: solarBars,
          }
        : null,
    team:
      head || text(farmCopy.teamNote)
        ? {
            section: team,
            head: head ? { ...head, bio: head.bio || team.paragraphs[0] || '' } : null,
            group: text(farmCopy.teamNote)
              ? {
                  title: text(farmCopy.teamNote),
                  role: text(farmCopy.teamNoteRole),
                  text: team.paragraphs[1] ?? '',
                }
              : null,
          }
        : null,
    others: { section: othersCopy, items: buildOthers(all.docs, b.id) },
    cta: {
      heading: contactCopy.heading,
      text: contactCopy.paragraphs[0] ?? '',
      email: email
        ? { label: email, href: `mailto:${email}?subject=${encodeURIComponent(`${name} enquiry`)}` }
        : null,
      phone: chrome.phoneDisplay ? { label: chrome.phoneDisplay, href: phoneHref } : null,
      form: { href: '/contact?business=poultry' },
    },
  }
}

const cached = unstable_cache(() => loadPoultryPage(false), ['page-poultry'], {
  tags: POULTRY_TAGS,
})

/** The data for the CEMS Poultry page. Draft mode reads drafts and is never cached. */
export const getPoultryPage = (draft = false): Promise<PoultryPageData | null> =>
  draft ? loadPoultryPage(true) : cached()
