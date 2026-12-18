/* eslint-disable @typescript-eslint/no-explicit-any -- the prototype's business data is untyped by nature; every field is checked as it is mapped */
/**
 * Step 5: the five businesses with every section, their map places, journey milestones and
 * relationships to people, projects, clients, goals and locations. The shells were created earlier
 * (so places and milestones could point at them); this completes them.
 */
import { NUMERIC_PATTERN } from '@/fields/figure'
import { iconKeys, KIND_ICON_SET } from '@/icons/registry'

import { PERSON_ALIASES } from '../../../data/people'
import type { Migration } from '../context'
import { BUSINESS_KINDS, copy, districts as districtList, kindOf, raw, type Kind } from '../data'
import { splitFigure } from '../figures'
import { lexicalFromBlocks } from '../richtext'
import { parseJourneyItem, parseMilestone, sortYearOf } from '../tuples'
import {
  OM_STORY_SECTION,
  bindBrtStat,
  extraMapStats,
  fixOmLead,
  galleryPoints,
  ganttRows,
  mapHeadingTokens,
  mediaTotals,
  pillLabels,
} from '../phase5'
import { button, heading, section, titleLines } from './pages'
import { projectKey } from './content'
import { mediaId, slugOf } from './reference'

type FigRow = [string, string, string]
const PAGE_OF: Record<Kind, string> = {
  energy: 'energy',
  mep: 'mep',
  om: 'om',
  hospitality: 'hospitality',
  poultry: 'poultry',
}

/** `[value, suffix, label]` rows (hero and flagship numbers) as CMS figures. */
function figures(rows: FigRow[], where: string, kind?: Kind) {
  return rows.map(([rawValue, suffix, label]) => {
    // "10,000+" and "45+" keep the digits as the value and move the "+" in front of the unit.
    const split = splitFigure(rawValue, label)
    if (!split || !NUMERIC_PATTERN.test(split.value))
      throw new Error(`${where}: "${rawValue}" is not a plain number`)
    const unit = `${split.suffix ?? ''}${suffix}`
    const row = { value: split.value, ...(unit ? { suffix: unit } : {}), label }
    return kind ? bindBrtStat(kind, row) : row
  })
}

/** `["5.2 MW", "of solar"]` rows (impact and case numbers) as CMS figures. */
function figuresFromText(rows: [string, string][], where: string, kind?: Kind) {
  return rows.map(([text, label]) => {
    const figure = splitFigure(text, label)
    if (!figure) throw new Error(`${where}: "${text}" has no leading number`)
    return kind ? bindBrtStat(kind, figure) : figure
  })
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const monthOf = (text: string, fallback: number): number => {
  const found = MONTHS.findIndex((month) => text.toLowerCase().includes(month))
  return found >= 0 ? found + 1 : Math.min(fallback, 12)
}

type Place = { key: string; name: string; businesses: Set<Kind> }

/** One place per district (or abroad country), reusing the About outreach places where they match. */
class Places {
  private byDistrict = new Map<string, string>()
  readonly all = new Map<string, Place>()

  constructor() {
    for (const row of raw<[string, string, string[], string[]][]>('about', 'LOC')) {
      const [name, , districts] = row
      this.all.set(name, { key: name, name, businesses: new Set() })
      if (districts.length === 1) this.byDistrict.set(districts[0] as string, name)
    }
  }

  async resolve(
    m: Migration,
    districtId: string,
    label: string,
    province: string,
    kind: Kind,
  ): Promise<string> {
    let key = this.byDistrict.get(districtId)
    if (!key) {
      key = label
      const abroad = districtId.startsWith('abroad')
      const districtName = districtList().find((d) => d.id === districtId)
      if (!abroad && !districtName)
        throw new Error(`Map place "${label}": district "${districtId}" is not in the map data`)
      await m.upsert({
        collection: 'locations',
        key,
        where: { name: { equals: label } },
        data: abroad
          ? {
              name: label,
              abroad: true,
              country: label,
              outreach: false,
              order: 1000 + this.all.size,
            }
          : {
              name: label,
              abroad: false,
              province,
              districts: [m.id('districts', districtId)],
              outreach: false,
              order: 1000 + this.all.size,
            },
      })
      this.byDistrict.set(districtId, key)
      this.all.set(key, { key, name: label, businesses: new Set() })
    }
    this.all.get(key)?.businesses.add(kind)
    return key
  }
}

const iconFor = (kind: Kind, icon: string, where: string): string => {
  const set = KIND_ICON_SET[kind]
  if (set && !iconKeys(set).includes(icon))
    throw new Error(`${where}: icon "${icon}" is not in the ${set} set`)
  return icon
}

export async function importBusinesses(m: Migration): Promise<void> {
  const places = new Places()
  const logoClients = new Map<string, string>()
  for (const [id, name] of raw<[string, string][]>('index', 'LOGOS')) logoClients.set(name, id)
  for (const name of raw<string[]>('index', 'WORDMARKS'))
    logoClients.set(name, `wordmark-${slugOf(name)}`)

  const indexBiz = raw<[string, string, string, string, string][]>('index', 'BIZ')
  const aboutBiz = raw<{ n: string; txt: string }[]>('about', 'BIZ')
  const units = raw<{ id: string; c: string; staff?: [number, string] }[]>('team', 'UNITS')
  const navSubtitles = new Map<Kind, string>()
  for (const [name, , sub] of [
    ...raw<[string, string, string][]>('poultry', 'OTHERS'),
    ...raw<{ others: [string, string, string][] }>('energy', 'D').others,
  ]) {
    navSubtitles.set(kindOf(name) as Kind, sub)
  }

  const companyMilestones = new Set(
    raw<unknown[]>('about', 'MS')
      .map(parseMilestone)
      .map((ms) => `${ms.year}|${ms.title}|${ms.business}`),
  )
  const journeyIds = new Map<Kind, (number | string)[]>()
  const result: Record<string, Record<string, unknown>> = {}

  for (const kind of BUSINESS_KINDS) {
    const page = PAGE_OF[kind]
    const top = section(page, 'top')
    const h1 = (copy()[page]?.selectors.h1Html ?? '') as string
    const biz = indexBiz.find((row) => kindOf(row[0]) === kind)
    const about = aboutBiz.find((row) => kindOf(row.n) === kind)
    if (!biz || !about) throw new Error(`${kind}: not found on the Home or About business list`)

    const standard = kind === 'energy' || kind === 'mep' || kind === 'om'
    const D = standard ? raw<Record<string, any>>(page, 'D') : null

    const basics = {
      kind,
      name: D?.name ?? biz[0],
      shortName: {
        energy: 'Energy',
        mep: 'MEP',
        om: 'O&M',
        hospitality: 'Hospitality',
        poultry: 'Poultry',
      }[kind],
      logoLight: mediaId(m, kind === 'energy' ? 'cems-energy-dark.png' : `cems-${kind}.png`),
      ...(kind === 'energy' ? { logoDark: mediaId(m, 'cems-energy.png') } : {}),
      cardImage: mediaId(m, biz[2].replace(/^assets\//, '')),
      navSubtitle: navSubtitles.get(kind),
      cardDescription: biz[3],
      aboutDescription: about.txt,
      accentColour: D?.accent ?? units.find((u) => kindOf(u.id) === kind)?.c,
    }

    const lines = titleLines(h1)
    const hero = {
      ...lines,
      lead: fixOmLead(kind, top.lead),
      primaryButton: button(
        top.buttons[0]?.text,
        top.buttons[0]?.href,
        m,
        `businesses/${kind}.hero.primaryButton`,
      ),
      secondaryButton: button(
        top.buttons[1]?.text,
        top.buttons[1]?.href,
        m,
        `businesses/${kind}.hero.secondaryButton`,
      ),
      ...(D ? { figs: figures(D.heroFigs, `${kind} hero figure`, kind) } : {}),
    }

    const data: Record<string, unknown> = { ...basics, hero }

    if (D) {
      const pills = pillLabels(
        copy()[page]?.selectors.subnavLabels as string[] | undefined,
        copy()[page]?.selectors.subnavTargets as string[] | undefined,
      )
      const sec = (id: string) => ({ ...heading(page, id), navLabel: pills[id] })
      const mediaSection = kind === 'energy' ? 'own' : 'gallery'

      // Journey milestones first, so the business can point at them.
      const ids: (number | string)[] = []
      for (const [index, row] of (D.journey as unknown[][]).entries()) {
        const j =
          kind === 'om'
            ? (() => {
                const [year, title, text, held] = row as [string, string, string, number]
                return { year, title, text, tag: null as string | null, major: false, held }
              })()
            : { ...parseJourneyItem(row), held: undefined as number | undefined }
        const aboutKey = `${j.year}|${j.title}|${kind}`
        if (companyMilestones.has(aboutKey)) {
          // Already imported as a company milestone: keep its values and only add the journey label.
          const id = m.id('milestones', `about-${j.year}-${slugOf(j.title)}`)
          if (j.tag) {
            await m.upsert({
              collection: 'milestones',
              key: `about-${j.year}-${slugOf(j.title)}`,
              where: { and: [{ year: { equals: j.year } }, { title: { equals: j.title } }] },
              data: { tag: j.tag },
            })
          }
          ids.push(id)
          continue
        }
        ids.push(
          await m.upsert({
            collection: 'milestones',
            key: `${kind}-${slugOf(j.year)}-${slugOf(j.title)}`,
            where: {
              and: [
                { title: { equals: j.title } },
                { year: { equals: j.year } },
                { business: { equals: m.id('businesses', kind) } },
              ],
            },
            data: {
              year: j.year,
              sortYear: sortYearOf(j.year),
              sortMonth: monthOf(j.year, index + 1),
              title: j.title,
              text: j.text,
              ...(j.tag ? { tag: j.tag } : {}),
              major: j.major,
              showOnAbout: false,
              business: m.id('businesses', kind),
              ...(j.held !== undefined ? { contractsHeld: j.held } : {}),
            },
          }),
        )
      }
      journeyIds.set(kind, ids)

      const clientFor = (name: string) => {
        const key = logoClients.get(name)
        return key && m.has('clients', key) ? { client: m.id('clients', key) } : { name }
      }

      data.overview = {
        intro: D.intro,
        body: (D.body as string[]).map((text) => ({ text })),
        partners: (D.partners as string[]).map(clientFor),
        serve: (D.serve as [string, string, string][]).map(([icon, title, text]) => ({
          icon: iconFor(kind, icon, `${kind} serve`),
          title,
          text,
        })),
      }
      data.services = (D.services as Record<string, any>[]).map((s) => ({
        icon: iconFor(kind, s.k, `${kind} service`),
        key: s.k,
        name: s.n,
        short: s.s,
        description: s.d,
        ...(s.fig?.[0] ? { figure: figures([s.fig], `${kind} service ${s.k}`)[0] } : {}),
        delivers: (s.del as string[]).map((text) => ({ text })),
        examples: (s.eg as string[]).map((text) => ({ text })),
      }))
      data.steps = (D.steps as [string, string, string[], string][]).map(
        ([title, text, bullets, example]) => ({
          title,
          text,
          bullets: bullets.map((b) => ({ text: b })),
          example,
        }),
      )

      const flagship = section(page, 'flagship')
      data.viewAllLabel = flagship.links
        .find((link) => /view all/i.test(link.text))
        ?.text.replace(/\s*(→|&rarr;)\s*$/, '')
      data.flag = {
        eyebrow: undefined,
        title: flagship.subheadings[0],
        lead: flagship.paragraphs[0],
        nums: figures(D.flag.nums, `${kind} flagship number`, kind),
        decimals: kind === 'energy' ? 1 : 0,
        ...(D.flag.prov
          ? {
              barsHeading: flagship.subheadings[1],
              barsHint: flagship.paragraphs[1],
              bars: (D.flag.prov as [string, string, number, string][]).map(
                ([, label, value, note]) => ({ label, value, note }),
              ),
              unit: kind === 'energy' ? ' MW' : (D.flag.unit?.[1] as string | undefined),
            }
          : { barsHeading: flagship.subheadings[1], barsHint: flagship.paragraphs[1] }),
      }
      if (D.flagships) {
        const FLAGSHIP_PROJECTS: Record<string, string[]> = {
          energy: [
            'Designs for 4,000 solar lamps in refugee villages',
            'ISO 50001 energy management at nine sites',
            'Kari Mashkur Hydropower Plant',
            'Energy baseline survey in refugee villages',
          ],
          mep: [
            'King Khalid International Airport pumping stations',
            'Mataltan Hydropower Plant',
            'Arbab Niaz Stadium',
            'AH City township',
          ],
        }
        data.flagshipCards = (D.flagships as Record<string, any>[]).map((f, i) => ({
          type: f.t,
          meta1: f.y,
          meta2: f.c,
          title: f.n,
          figure: figures([f.f], `${kind} flagship ${i}`)[0],
          description: f.d,
          points: (f.list as string[]).map((text) => ({ text })),
          project: m.id('projects', projectKey(FLAGSHIP_PROJECTS[kind]?.[i] as string)),
        }))
      }

      if (kind === 'energy') {
        data.ownSites = (D.own as Record<string, any>[]).map((o) => ({
          name: o.n,
          where: o.w,
          kw: Number.parseFloat(String(o.kw)),
          type: o.type,
          description: o.d,
          photos: (o.ph as [string][]).map(([src]) => ({
            photo: mediaId(m, src.replace(/^assets\//, '')),
          })),
        }))
      } else {
        data.gallery = (D.gallery as Record<string, any>[]).map((g) =>
          kind === 'mep'
            ? {
                name: g.n,
                where: g.w,
                image: mediaId(m, g.img.replace(/^assets\//, '')),
                sector: g.a,
                scope: g.b,
                description: g.d,
              }
            : {
                name: g.n,
                where: g.since,
                image: mediaId(m, g.img.replace(/^assets\//, '')),
                sector: g.c,
                description: g.d,
                points: galleryPoints(g.w),
              },
        )
      }

      data.mediaTotals = mediaTotals(kind, D)

      if (kind === 'energy' || kind === 'mep') {
        const types = D.types as Record<string, [string, string]>
        const sites = []
        for (const [districtId, label, province, items] of D.sites as [
          string,
          string,
          string,
          [string, string][],
        ][]) {
          const placeKey = await places.resolve(m, districtId, label, province, kind)
          sites.push({
            location: m.id('locations', placeKey),
            label,
            items: items.map(([type, text]) => {
              if (!types[type])
                throw new Error(`${kind} site ${label}: type "${type}" is not defined`)
              return { type, text }
            }),
          })
        }
        data.map = {
          types: Object.entries(types).map(([key, [label, colour]]) => ({ key, label, colour })),
          sites,
          extraStats: extraMapStats(kind),
          ...(kind === 'mep' ? { outsideLabel: 'Outside Pakistan' } : {}),
        }
      }

      data.journey = ids
      data.impact = figuresFromText(D.impact as [string, string][], `${kind} impact`, kind)
      data.sdgs = (D.sdg as [number, string, string, string][]).map(([n, , , text]) => ({
        sdg: m.id('sdgs', String(n)),
        text,
      }))
      const team = D.team as [string, string, string, number | null][]
      const personId = (name: string) => m.id('people', PERSON_ALIASES[name]?.name ?? name)
      data.head = personId((team.find((t) => t[3] === 1) ?? team[0])[0])
      data.team = team.map(([name]) => personId(name))

      data.copy = {
        overview: sec('overview'),
        services: sec('services'),
        approach: sec('approach'),
        flagship: sec('flagship'),
        media: sec(mediaSection),
        map: (() => {
          const where = sec('where')
          return { ...where, heading: mapHeadingTokens(kind, where.heading) }
        })(),
        journey: sec('journey'),
        impact: sec('impact'),
        team: sec('team'),
        ...(kind === 'om' ? { story: sec(OM_STORY_SECTION) } : {}),
        others: {
          eyebrow: undefined,
          heading: section(page, 'others').heading,
          lead: section(page, 'others').lead,
        },
      }
      const cta = section(page, 'contact')
      data.cta = {
        heading: cta.heading,
        text: cta.paragraphs[0],
        button: button(
          cta.buttons[0]?.text,
          cta.buttons[0]?.href,
          m,
          `businesses/${kind}.cta.button`,
        ),
      }

      if (kind === 'energy') {
        const est = section('energy', 'estimate')
        data.estimator = {
          enabled: true,
          eyebrow: est.eyebrow,
          heading: est.heading,
          lead: est.lead,
          ctaLabel: est.buttons[0]?.text,
        }
      }
      if (kind === 'om') data.om = omExtras(D)
    } else if (kind === 'hospitality') {
      data.hero = {
        ...hero,
        photos: (copy().hospitality?.selectors.heroImages as string[])
          .filter((s) => s.endsWith('.jpg'))
          .map((s) => ({ photo: mediaId(m, s.replace(/^assets\//, '')) })),
      }
      const story = section('hospitality', 'story')
      const sel = copy().hospitality?.selectors as Record<string, string | string[]>
      data.hotel = {
        story: lexicalFromBlocks(story.paragraphs.map((p) => ({ p }))),
        aim: sel.aim,
        solarTitle: section('hospitality', 'power').heading,
        solarText: lexicalFromBlocks([
          { p: section('hospitality', 'power').lead ?? '' },
          { ul: sel.solarBullets as string[] },
        ]),
        distanceHeading: 'How far from Florid?',
        distanceNote: section('hospitality', 'kalam').paragraphs[1],
        visitIntro: section('hospitality', 'visit').lead,
        mapsUrl: sel.mapsUrl,
        address: sel.address,
        included: section('hospitality', 'stay').listItems.map((text) => ({ text })),
      }
      data.sections = pageSections('hospitality', {
        mediaFor: (file) => mediaId(m, file),
        images: {
          story: [
            ['hosp/florid-grounds.jpg'],
            ['hosp/florid-reception.jpg'],
            ['hosp/dining-breakfast-view.jpg'],
          ],
          different: [['hosp/florid-day.jpg', 'The main building, huts and lawns of Florid Hotel']],
          power: [['hosp/florid-solar.jpg', 'The solar canopy at Florid Hotel']],
          reviews: [['hosp/garden-bonfire.jpg']],
          team: [['hosp/florid-team.jpg', 'Team Florid']],
        },
        // The room and hut totals are added up from the rooms, so the text carries tokens.
        swaps: [
          ['24 rooms', '{rooms} rooms'],
          ['9 private huts', '{huts} private huts'],
        ],
      })
      const hamza = m.id('people', 'Hamza Khan')
      data.head = hamza
      data.team = [hamza]
      m.flag(
        'Hotel',
        'Where the distances come from',
        'The prototype names no source; "distanceSource" is left empty until CEMS says.',
      )
    } else {
      const sel = copy().poultry?.selectors as Record<string, string[]>
      data.hero = {
        ...hero,
        // `*...*` marks the words shown in italics.
        titleLine2: '*controlled, biosecure* sheds.',
        // The shed count is added up from the farms.
        lead: (hero.lead ?? '').replace(
          'five climate-controlled sheds',
          '{shedsWord} climate-controlled sheds',
        ),
        photos: sel.heroImages?.map((s) => ({ photo: mediaId(m, s.replace(/^assets\//, '')) })),
      }
      if (!String((data.hero as { lead: string }).lead).includes('{shedsWord}'))
        throw new Error('poultry hero lead no longer says "five climate-controlled sheds"')
      data.farm = {
        pillars: sel.pillars?.map((row) => {
          const [, title = '', text = ''] = row.split(' | ')
          return { title, text: text.replace('169 kW', '{kw} kW') }
        }),
        betweenEyebrow: 'Between every flock',
        betweenHeading: 'A clean start for every new flock',
        heroCaptionTitle: '{ShedsWord} controlled sheds',
        heroCaptionText: '{farmList}, Peshawar',
        stripLabels: {
          sheds: 'controlled sheds',
          farms: 'farms near Peshawar',
          birdsPerFlock: 'birds in each flock',
          flocksPerYear: 'flocks a year',
          birdsPerYear: 'birds a year at full capacity',
          solar: 'of solar power',
        },
        timelineToday: '{ShedsWord} solar-powered sheds, with room for {birdsYear} birds a year.',
        cycleNote: '{FlocksWord} cycles a year in every shed, about two months each.',
        solarTotalNote: 'Across {shedsWord} sheds',
        teamNoteRole: 'Farm and animal health teams',
        betweenFlocks: sel.betweenFlocks?.map((row) => {
          const [title = '', text = ''] = row.split(' | ')
          return { text: `${title.replace(/^\d+\.\s*/, '')}: ${text}` }
        }),
        solarText: lexicalFromBlocks([{ p: section('poultry', 'solar').lead ?? '' }]),
        teamNote: 'About 30 people',
      }
      data.sections = pageSections('poultry', {
        mediaFor: (file) => mediaId(m, file),
        images: {
          biosecurity: [['shed-team.jpg']],
          solar: [['naguman-sheds.jpg']],
        },
        // Totals are added up from the farms, so the wording carries tokens.
        swaps: [
          ['Two farms, five sheds', '{FarmsWord} farms, {shedsWord} sheds'],
          ['128,000 birds', '{birds} birds'],
          ['runs six flocks', 'runs {flocksWord} flocks'],
        ],
        // The three pillars are stored on the business; the prototype repeats them as paragraphs.
        keepParagraphs: { approach: 2 },
      })
      const inam = m.id('people', 'Dr Inam')
      data.head = inam
      data.team = [inam]
    }

    result[kind] = data
  }

  // Business pages carry numbers in their wording (districts, rooms, plants): flag them once.
  m.flag(
    'Businesses',
    'Counts written into headings and leads',
    'For example "28 districts" (Energy map), "24 rooms ... 9 huts" (Hotel), "25 areas" (About). They are typed text; if the numbers change, the words must be edited too.',
  )
  m.flag(
    'Businesses',
    'Founding year (decision D12)',
    'Energy says "Since 2019", MEP "since 2017" and the About timeline starts in 2017. CEMS to confirm.',
  )
  m.flag(
    'Businesses',
    'USAID as an Energy partner',
    'USAID is listed as an Energy partner but no USAID project appears on the Energy page (only the research project on Projects).',
  )

  for (const kind of BUSINESS_KINDS) {
    await m.upsert({
      collection: 'businesses',
      key: kind,
      where: { kind: { equals: kind } },
      data: { ...(result[kind] as Record<string, unknown>), slug: kind, generateSlug: false },
      label: kind,
    })
  }

  // Which businesses worked in each place (shown on the maps).
  for (const place of places.all.values()) {
    if (place.businesses.size === 0) continue
    await m.upsert({
      collection: 'locations',
      key: place.key,
      where: { name: { equals: place.name } },
      data: { businesses: [...place.businesses].map((kind) => m.id('businesses', kind)) },
    })
  }
}

/** Every section of a Hospitality or Poultry page, keyed by its id, so none of its text is left behind. */
export function pageSections(
  page: string,
  options: {
    images?: Record<string, [file: string, caption?: string][]>
    mediaFor?: (file: string) => number | string
    /** Exact text swaps (numbers become tokens). Each must match, so a changed prototype fails loudly. */
    swaps?: [from: string, to: string][]
    /** Paragraphs to drop per section (the prototype repeats some text elsewhere). */
    keepParagraphs?: Record<string, number>
  } = {},
) {
  const swapAll = (text: string | undefined): string | undefined => {
    let out = text
    for (const [from, to] of options.swaps ?? [])
      if (out?.includes(from)) out = out.replace(from, to)
    return out
  }
  const result = (copy()[page]?.sections ?? [])
    .filter((s) => s.id !== 'top' && s.id !== 'footer' && !/in-numbers$/.test(s.id))
    .map((s) => ({
      key: s.id,
      eyebrow: s.eyebrow,
      heading: swapAll(s.heading),
      lead: swapAll(s.lead),
      paragraphs: s.paragraphs
        .slice(0, options.keepParagraphs?.[s.id] ?? s.paragraphs.length)
        .map((text) => ({ text })),
      ...(options.images?.[s.id] && options.mediaFor
        ? {
            images: options.images[s.id]?.map(([file, caption]) => ({
              image: options.mediaFor?.(file),
              ...(caption ? { caption } : {}),
            })),
          }
        : {}),
    }))
  for (const [from] of options.swaps ?? []) {
    const used = (copy()[page]?.sections ?? []).some(
      (s) => s.heading?.includes(from) || s.lead?.includes(from),
    )
    if (!used) throw new Error(`${page}: text "${from}" is no longer in the prototype copy`)
  }
  return result
}

function omExtras(D: Record<string, any>) {
  const wording = (text: string | undefined, label: 'Won' | 'Renewed') =>
    new RegExp(`${label} in ([A-Za-z]+ \\d{4})`).exec(text ?? '')?.[1]
  const toDate = (decimal: number) => {
    const year = Math.floor(decimal)
    const day = Math.round((decimal - year) * 365)
    return new Date(Date.UTC(year, 0, 1 + day)).toISOString()
  }
  const where = D.where as {
    stations: string[]
    depots: Record<string, string>
    h: string
    sub: string
    facts: string[]
    stats: [string, string][]
  }
  return {
    contracts: (
      D.contracts as { k: string; n: string; s: string; p: Record<string, string> }[]
    ).map((c) => ({
      key: c.k,
      name: c.n,
      scope: c.s,
      won: wording(c.p['2020'] ?? c.p['2026'], 'Won'),
      renewed: wording(c.p['2026'], 'Renewed'),
      term: 'Five years',
      pill2020: c.p['2020'],
      pill2026: c.p['2026'],
    })),
    story: Object.entries(D.story as Record<string, { when: string; h: string; p: string[] }>).map(
      ([year, s]) => ({
        year: Number(year),
        held: year === '2020' ? 1 : 3,
        of: 3,
        heading: s.h,
        text: s.p.join('\n\n'),
      }),
    ),
    gantt: ganttRows(D.flag.rows as [string, number, number, string, string, string[]][], toDate),
    stations: where.stations.map((name, i) => ({
      name,
      endStation: name in where.depots || i === 0 || i === where.stations.length - 1,
      ...(where.depots[name] ? { depot: where.depots[name] } : {}),
    })),
    routeInfo: {
      heading: where.h,
      subheading: where.sub,
      facts: where.facts.map((text) => ({ text })),
    },
    routeFacts: where.stats.map(([value, label]) => ({ label, value })),
  }
}
