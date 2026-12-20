/**
 * Steps 4: the figures (`stats`), the solar estimator constants, site settings and the page globals
 * (Home, About, Team, Contact, Projects). Hard-coded copy comes from scripts/out/copy.json.
 */
import { LEGACY_REDIRECTS } from '@/lib/legacyRedirects'

import { STATS } from '../../../data/stats'
import type { Migration } from '../context'
import { copy, kindOf, raw, type Kind } from '../data'
import { mediaId, slugOf } from './reference'

type Section = ReturnType<typeof copy>[string]['sections'][number]

const pages = () => copy()

export function section(page: string, id: string): Section {
  const found = pages()[page]?.sections.find((s) => s.id === id)
  if (!found) throw new Error(`${page}: no section "${id}" in copy.json`)
  return found
}

/** `eyebrow`, `heading`, `lead` of one section, ready for a page global's section group. */
export const heading = (page: string, id: string) => {
  const s = section(page, id)
  return { eyebrow: s.eyebrow, heading: s.heading, lead: s.lead }
}

const ROUTES: Record<string, string> = {
  'index.html': '/',
  'about.html': '/about',
  'team.html': '/team',
  'projects.html': '/projects',
  'contact.html': '/contact',
  'energy.html': '/businesses/energy',
  'mep.html': '/businesses/mep',
  'om.html': '/businesses/om',
  'hospitality.html': '/businesses/hospitality',
  'poultry.html': '/businesses/poultry',
}

/** A prototype link as a route on the new site. Anchors on the same page and external links are kept. */
export function route(href: string, m?: Migration, where = ''): string {
  const [file, hash] = href.split('#')
  const base = file ? ROUTES[file] : undefined
  const next = base ? `${base}${hash ? `#${hash}` : ''}` : href
  if (m && next !== href)
    m.changes.push({ path: where, rule: 'legacy-link', before: href, after: next })
  return next
}

export const button = (
  text: string | undefined,
  href: string | undefined,
  m: Migration,
  where: string,
) => (text && href ? { label: text, href: route(href, m, where) } : undefined)

/** Splits `Line one <span>line two</span>` (or `<em>`) into the two heading lines. */
export function titleLines(h1Html: string): { titleLine1: string; titleLine2: string } {
  const parts = h1Html.split(/<(?:span|em)>|<\/(?:span|em)>/)
  const first = (parts[0] ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const rest = parts
    .slice(1)
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return { titleLine1: first, titleLine2: rest }
}

export async function importStats(m: Migration): Promise<void> {
  await m.upsertGlobal('stats', {
    items: STATS.map((s) => ({
      key: s.key,
      label: s.label,
      value: s.value,
      unit: s.unit,
      display: s.display,
      source: s.source,
      needsConfirmation: s.needsConfirmation === true,
    })),
  })
  for (const s of STATS.filter((x) => x.needsConfirmation)) {
    m.flag('Figures', `${s.display}: ${s.label}`, s.source)
  }
}

/** Phase 2 seeded the estimator from the prototype; this makes sure the constants still agree with it. */
export async function importSolarEstimator(m: Migration): Promise<void> {
  const presets = raw<[string, number][]>('energy', 'FT')
  const covers = raw<[number, string][]>('energy', 'COV')
  await m.upsertGlobal('solar-estimator', {
    yieldKwhPerKwYear: raw<number>('energy', 'YIELD'),
    panelKw: raw<number>('energy', 'PANEL'),
    areaM2PerKw: raw<number>('energy', 'AREA'),
    co2TonnesPerKwYear: raw<number>('energy', 'CO2'),
    treeTonnesPerYear: raw<number>('energy', 'TREE'),
    // Clinic and "Most" are the choices the prototype starts on (plan appendix E).
    presets: presets.map(([label, monthlyKwh]) => ({
      key: slugOf(label),
      label,
      monthlyKwh,
      isDefault: label === 'Clinic',
    })),
    covers: covers.map(([fraction, label]) => ({ label, fraction, isDefault: label === 'Most' })),
  })
}

export async function importSiteSettings(m: Migration): Promise<void> {
  const enquiry = section('contact', 'enquiry')
  const directions = enquiry.buttons.find((b) => /directions/i.test(b.text))
  if (!directions) throw new Error('contact: "Get directions" link not found')
  await m.upsertGlobal('site-settings', { directionsUrl: directions.href })
}

const statRow = (stat: string, label?: string) => ({
  figure: { stat, ...(label ? { label } : {}) },
})

export async function importHome(m: Migration): Promise<void> {
  const top = section('index', 'top')
  const numbers = section('index', 'cems-in-numbers')
  const brt = section('index', 'brt')
  const about = section('index', 'about')
  const cta = section('index', 'contact')
  const statKeys = ['headcount', 'mep-projects', 'solar-mw', 'brt-journeys']
  const spotlightKeys = ['brt-journeys', 'brt-commuters', 'brt-staff']
  const slides = raw<[string, string, string][]>('index', 'SLIDES')

  const lines = titleLines(String(copy().index?.selectors.h1Html ?? top.heading ?? ''))
  const ventures = section('index', 'ventures')
  const ventureKinds: Kind[] = ['hospitality', 'poultry']
  if (ventures.paragraphs.length !== ventureKinds.length)
    throw new Error('home: expected two venture paragraphs')

  await m.upsertGlobal('home', {
    hero: {
      eyebrow: top.eyebrow,
      title: lines.titleLine1,
      titleAccent: lines.titleLine2,
      lead: top.lead,
      primaryButton: button(
        top.buttons[0]?.text,
        top.buttons[0]?.href,
        m,
        'home.hero.primaryButton',
      ),
      secondaryButton: button(
        top.buttons[1]?.text,
        top.buttons[1]?.href,
        m,
        'home.hero.secondaryButton',
      ),
    },
    slides: slides.map(([src, title, caption]) => ({
      image: mediaId(m, src.replace(/^assets\//, '')),
      title,
      caption,
    })),
    businesses: heading('index', 'businesses'),
    figures: statKeys.map((key, i) => statRow(key, numbers.figures[i]?.label)),
    // The prototype has no visible heading here, only the section's accessible name.
    numbersHeading: { heading: 'CEMS in numbers' },
    who: { eyebrow: about.eyebrow, heading: about.heading, lead: about.paragraphs[0] },
    whoImage: mediaId(m, 'brt-dewatering.jpg'),
    whoLink: { label: 'Read our story →', href: '/about' },
    projects: {
      ...heading('index', 'projects'),
      button: button(
        section('index', 'projects').buttons[0]?.text,
        section('index', 'projects').buttons[0]?.href,
        m,
        'home.projects.button',
      ),
    },
    spotlight: {
      eyebrow: brt.eyebrow,
      heading: brt.heading,
      text: brt.lead,
      image: mediaId(m, 'brt-platform-screen-doors.jpg'),
      figures: spotlightKeys.map((key, i) => statRow(key, brt.figures[i]?.label)),
      button: button(brt.buttons[0]?.text, brt.buttons[0]?.href, m, 'home.spotlight.button'),
    },
    ventures: {
      ...heading('index', 'ventures'),
      items: ventureKinds.map((kind, i) => ({
        business: m.id('businesses', kind),
        title: ventures.subheadings[i],
        text: ventures.paragraphs[i],
      })),
    },
    recognition: heading('index', 'recognition'),
    clients: heading('index', 'clients'),
    sdgs: heading('index', 'sdgs'),
    cta: {
      heading: cta.heading,
      text: cta.paragraphs[0],
      button: button(cta.buttons[0]?.text, cta.buttons[0]?.href, m, 'home.cta.button'),
    },
  })
  m.flag(
    'Home',
    'Headcount',
    'The Home page uses the one "headcount" figure (320+); the paragraph under "Who we are" still says "more than 320 people" in its own words.',
  )
  m.omit(
    'Home',
    'Counters in the Who-we-are band',
    'The four values under "Who we are" now come from the one values list (About).',
  )
}

const VALUE_KEYS = ['integrity', 'sustainability', 'collaboration', 'excellence', 'responsibility']

export async function importAbout(m: Migration): Promise<void> {
  const top = section('about', 'top')
  const story = section('about', 'story')
  const cta = section('about', 'contact')
  const values = raw<[string, string, string][]>('about', 'VAL')
  const home = section('index', 'about')
  const homeValues = home.listItems.map((li) => li.replace(/([a-z])([A-Z])/, '$1|$2'))

  // D8: one list. About has five values with examples; Home names four, one of which (Innovation) is not on About.
  const rows = values.map(([title, text, example], i) => ({
    icon: VALUE_KEYS[i],
    title,
    text,
    example,
    showOnHome: homeValues.some((v) => v.startsWith(title)),
  }))
  const innovation = homeValues.find((v) => v.startsWith('Innovation'))
  if (innovation) {
    rows.push({
      icon: 'excellence',
      title: 'Innovation',
      text: innovation.split('|')[1] ?? '',
      example: '',
      showOnHome: true,
    })
    m.flag(
      'About',
      'Values list (decision D8)',
      'Home names four values and About five; "Innovation" is only on Home. The one list holds all six, with the four Home values ticked. The Innovation icon is a placeholder (Excellence). CEMS to confirm the final list.',
    )
  }

  const prov = raw<Record<string, [string, string, string]>>('about', 'PROV')
  const impact = raw<[string, string, string][]>('about', 'IMP')
  const impactKeys = [
    'solar-mw',
    'co2-solar',
    'education-facilities',
    'health-facilities',
    'brt-journeys',
    'brt-co2',
    'birds-per-year',
    'poultry-sheds',
  ]
  const mission = (copy().about?.script.find((s) => s.id === 'mission')?.items ?? []) as string[]
  const aboutLines = titleLines(String(copy().about?.selectors.h1Html ?? top.heading ?? ''))
  const [intro, ...rest] = story.paragraphs
  const visionText = story.paragraphs.find((p) => p.startsWith('To lead Pakistan'))
  const missionIntro = story.paragraphs.find((p) => p.startsWith('We aim for excellence'))
  const storyParagraphs = rest.filter((p) => p !== visionText && p !== missionIntro)

  await m.upsertGlobal('about', {
    hero: {
      title: aboutLines.titleLine1,
      titleAccent: aboutLines.titleLine2,
      lead: top.lead,
    },
    figures: ['brt-journeys', 'solar-mw', 'outreach-areas', 'headcount'].map((key) => statRow(key)),
    who: {
      eyebrow: story.eyebrow,
      heading: story.heading,
      intro,
      paragraphs: storyParagraphs.map((text) => ({ text })),
      visionHeading: story.subheadings[0],
      vision: visionText,
      missionHeading: story.subheadings[1],
      missionIntro,
      mission: mission.map((text) => ({ text })),
    },
    valuesSection: heading('about', 'values'),
    values: rows,
    businesses: heading('about', 'businesses'),
    journey: heading('about', 'journey'),
    outreach: (() => {
      const h = heading('about', 'outreach')
      const lead = h.lead?.replace(/\b25 areas\b/, '{areas} areas')
      if (lead !== h.lead)
        m.changes.push({
          path: 'global/about.outreach.lead',
          rule: 'computed-figure',
          before: '25 areas',
          after: '{areas} areas (counted from Locations)',
        })
      return { ...h, lead }
    })(),
    provinces: Object.entries(prov).map(([province, [, , summary]]) => ({ province, summary })),
    impactSection: heading('about', 'impact'),
    impact: impact.map(([, label, business], i) => ({
      ...statRow(impactKeys[i] as string, label),
      business: m.id('businesses', kindOf(business) as Kind),
    })),
    sdgContributions: raw<[number, string, string, string, string][]>('about', 'SDG').map(
      ([n, , , text, business]) => ({
        sdg: m.id('sdgs', String(n)),
        text,
        business: m.id('businesses', kindOf(business) as Kind),
      }),
    ),
    defaultSdg: m.id('sdgs', '7'),
    cta: {
      heading: cta.heading,
      text: cta.paragraphs[0],
      button: button(cta.buttons[0]?.text, cta.buttons[0]?.href, m, 'about.cta.button'),
    },
  })
  m.flag(
    'About',
    'People figure (decision D7)',
    'The prototype About hero said "300+ people"; it now uses the one headcount figure (320+).',
  )
  m.changes.push({
    path: 'global/about.figures[3]',
    rule: 'headcount-one-source',
    before: '300+ people employed',
    after: 'headcount figure (320+)',
  })
}

export async function importTeamPage(m: Migration): Promise<void> {
  const top = section('team', 'top')
  const join = section('team', 'join')
  const figures = ['team-leaders', 'team-units', 'headcount']
  await m.upsertGlobal('team-page', {
    hero: { title: top.heading, lead: top.lead },
    figures: figures.map((key, i) => statRow(key, top.figures[i]?.label)),
    leadership: heading('team', 'leadership'),
    director: m.id('people', raw<{ n: string }>('team', 'DIR').n),
    ceo: m.id('people', raw<{ n: string }>('team', 'CEO').n),
    organogram: heading('team', 'organogram'),
    everyone: heading('team', 'everyone'),
    join: {
      heading: join.heading,
      button: button(join.buttons[0]?.text, '/careers', m, 'team.join.button'),
    },
  })
  m.changes.push({
    path: 'global/team-page.join.button',
    rule: 'legacy-link',
    before: '#footer (Get in touch)',
    after: '/careers',
  })
  m.flag(
    'Team',
    'Dot map heading',
    'The "Everyone at CEMS" lead says "325 people" in its own words; the prototype computes 325 from the data while Home says 320+ (decision D7).',
  )
}

/**
 * The Careers page has no counterpart in the prototype, so its copy is written here (plain, short,
 * nothing that is not true) and flagged for CEMS to read. Jobs are entered by editors in the admin.
 */
export async function importCareersPage(m: Migration): Promise<void> {
  await m.upsertGlobal('careers-page', {
    hero: {
      title: 'Build things that',
      titleAccent: 'keep running.',
      lead: 'Join the engineers, operators and hosts who look after power, buildings, transport and people across Pakistan.',
    },
    roles: {
      eyebrow: 'Open positions',
      heading: 'Where we are hiring',
      lead: 'Every role below is open now. Choose one, or send a general application.',
    },
    noRolesText:
      'We have no open positions at the moment. Send a general application and we will keep it for the next opening.',
    apply: {
      eyebrow: 'Apply',
      heading: 'Send your application',
      lead: 'Tell us who you are and attach your CV as a PDF. A person on the hiring team reads every application.',
    },
    successMessage:
      'The hiring team will read your application and reply to the email address you gave.',
    errorMessage:
      'Something went wrong on our side. Your details are still in the form. Please try again.',
    autoReplyWording: '',
    cta: {
      heading: 'Not sure where you fit?',
      text: 'Write to us and tell us what you do best.',
      button: { label: 'Contact us', href: '/contact#enquiry' },
    },
  })
  m.flag(
    'Careers',
    'Page copy',
    'The Careers page is new (not in the prototype). Its wording is a draft for CEMS to read and change in the admin; the reply time in the confirmation email is left empty until CEMS states one.',
  )
}

export async function importContactPage(m: Migration): Promise<void> {
  const top = section('contact', 'top')
  const enquiry = section('contact', 'enquiry')
  const social = section('contact', 'social')
  const florid = section('contact', 'florid')
  const faq = section('contact', 'faq')
  const guidance = raw<{ k: string; hint: string }[]>('contact', 'BIZ')
  const BUSINESS_OF: Record<string, string> = {
    en: 'energy',
    mep: 'mep',
    om: 'om',
    ho: 'hospitality',
    po: 'poultry',
    any: 'unsure',
  }
  const quickLabels = (copy().contact?.selectors.quickLabels ?? []) as string[]

  await m.upsertGlobal('contact-page', {
    hero: { title: top.heading, lead: top.lead },
    quickCards: {
      callLabel: quickLabels[0],
      emailLabel: quickLabels[1],
      visitLabel: quickLabels[2],
      directionsLabel: 'Get directions',
    },
    form: { eyebrow: enquiry.eyebrow, heading: enquiry.heading, lead: enquiry.lead },
    guidance: guidance.map((g) => ({ business: BUSINESS_OF[g.k], text: g.hint })),
    social: { eyebrow: social.eyebrow, heading: social.heading, lead: social.lead },
    socialCards: raw<{ n: string; h: string; t: string }[]>('contact', 'SOCIAL').map((s) => ({
      platform: s.n.toLowerCase(),
      handle: s.h,
      text: s.t,
    })),
    hotel: { heading: florid.heading, lead: florid.paragraphs[0] },
    faq: { eyebrow: faq.eyebrow, heading: faq.heading, lead: faq.lead },
  })
  m.flag(
    'Contact',
    'Success and error messages',
    'The prototype has none (it said "now email us"). New wording is written in Phase 8 and approved by CEMS.',
  )
  m.flag(
    'Contact',
    'Opening hours and WhatsApp',
    'Not in the prototype (plan README section 5, item 6). Left empty.',
  )
}

export async function importProjectsPage(m: Migration): Promise<void> {
  const top = section('projects', 'top')
  const years = section('projects', 'years')
  const cta = section('projects', 'contact')
  const recognition = section('projects', 'recognition')
  await m.upsertGlobal('projects-page', {
    hero: {
      title: top.heading,
      lead: top.lead,
      primaryButton: button(
        top.buttons[0]?.text,
        top.buttons[0]?.href,
        m,
        'projects.hero.primaryButton',
      ),
      secondaryButton: button(
        top.buttons[1]?.text,
        top.buttons[1]?.href,
        m,
        'projects.hero.secondaryButton',
      ),
    },
    // The first four hero figures; the fifth ("projects and programmes listed") is counted from the data.
    figures: ['mep-projects', 'solar-mw', 'brt-journeys', 'countries'].map((key, i) =>
      statRow(key, top.figures[i]?.label),
    ),
    portfolio: {
      eyebrow: top.eyebrow,
      // The prototype caption sits under a counted total: "projects and programmes listed on this page".
      totalLabel: top.figures[4]?.label,
      note: top.paragraphs[0],
    },
    clients: heading('projects', 'clients'),
    caseStudies: heading('projects', 'cases'),
    explorer: heading('projects', 'explore'),
    documents: { ...heading('projects', 'documents'), browseLabel: cta.buttons[1]?.text },
    growth: {
      ...heading('projects', 'years'),
      // "Ten years of growth, three countries": the numbers follow the data, so they become tokens.
      heading: (years.heading ?? '')
        .replace(/^Ten years/, '{YearsWord} years')
        .replace(/three countries/, '{countriesWord} countries'),
      regionsHeading: 'Where the work is',
    },
    growthCaveat:
      'Projects without a recorded start year appear in the list above but not in this chart. {missing} of {total} projects have no year.',
    recognition: {
      heading: 'Recognised by our clients',
      lead: recognition.paragraphs[0],
      button: { label: recognition.buttons[0]?.text, href: '/#recognition' },
    },
    cta: {
      heading: cta.heading,
      text: cta.paragraphs[0],
      button: { label: 'Start a project', href: '/contact#enquiry' },
    },
  })
  m.changes.push({
    path: 'global/projects-page.cta.button',
    rule: 'legacy-link',
    before: '#footer (Start a project)',
    after: '/contact#enquiry',
  })
  m.changes.push({
    path: 'global/projects-page.recognition.button',
    rule: 'legacy-link',
    before: '#top (See our recognition)',
    after: '/#recognition',
  })
}

/** The ten old addresses, so editors can see them in the admin (next.config.ts serves them). */
export async function importRedirects(m: Migration): Promise<void> {
  for (const { from, to } of LEGACY_REDIRECTS) {
    await m.upsert({
      collection: 'redirects',
      key: from,
      where: { from: { equals: from } },
      data: { from, to: { type: 'custom', url: to } },
    })
  }
}
