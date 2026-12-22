/* eslint-disable @typescript-eslint/no-explicit-any -- seed data is written as plain objects and checked by Payload on save */
/**
 * Test content for the Team and Careers pages: eight units, the people in them (two belong to two
 * units), the Team and Careers page copy and four jobs (two open, one past its closing date, one
 * switched off). The names are the ones on the old prototype; none has a photo, so no consent is
 * needed. Called from seed-pages.ts. Throwaway databases only.
 */
import type { Payload } from 'payload'

import { lexicalFromParagraphs } from './migrate/richtext'

type Upsert = (
  payload: Payload,
  collection: any,
  where: Record<string, unknown>,
  data: Record<string, unknown>,
) => Promise<{ id: number }>

type Deps = {
  upsert: Upsert
  ctx: { disableRevalidate: boolean }
  biz: Record<string, number>
}

type UnitSeed = {
  slug: string
  name: string
  short: string
  group: 'biz' | 'corp'
  colour: string
  description: string
  head: string
  headTitle: string
  members: [string, string][]
  staff?: [number, string]
}

const UNITS: UnitSeed[] = [
  {
    slug: 'energy',
    name: 'CEMS Energy',
    short: 'Energy',
    group: 'biz',
    colour: '#F2B705',
    description:
      'Leads solar design, energy audits and carbon management projects for hospitals, schools and development partners.',
    head: 'Engr Farhan Khattak',
    headTitle: 'Head of CEMS Energy',
    members: [
      ['Engr Safi Ullah', 'Energy Engineer'],
      ['Abid', 'Energy Projects Coordinator'],
    ],
  },
  {
    slug: 'mep',
    name: 'CEMS MEP',
    short: 'MEP',
    group: 'biz',
    colour: '#EA7622',
    description:
      'Leads the design and installation of mechanical, electrical and plumbing systems for hospitals, airports and commercial buildings.',
    head: 'Engr M Sohail',
    headTitle: 'Head of CEMS MEP',
    members: [],
    staff: [10, 'people across MEP projects'],
  },
  {
    slug: 'om',
    name: 'CEMS O&M',
    short: 'O&M',
    group: 'biz',
    colour: '#C4561A',
    description:
      'Keeps critical infrastructure running around the clock, with a 250-strong operations team.',
    head: 'Engr Tanzeel Khattak',
    headTitle: 'Head of CEMS O&M',
    members: [
      ['Engr Saad Ashad', 'O&M Engineer'],
      ['Engr Sohail Khan', 'O&M Engineer'],
      ['Asim Sohail', 'CEMS Representative'],
    ],
    staff: [250, 'people on the operations team'],
  },
  {
    slug: 'hospitality',
    name: 'CEMS Hospitality',
    short: 'Hospitality',
    group: 'biz',
    colour: '#E0A100',
    description: 'Runs Florid Hotel Kalam, the CEMS solar-powered retreat in the Kalam valley.',
    head: 'Hamza Khan',
    headTitle: 'Head of CEMS Hospitality',
    members: [],
    staff: [15, 'people at Florid Hotel Kalam'],
  },
  {
    slug: 'poultry',
    name: 'CEMS Poultry',
    short: 'Poultry',
    group: 'biz',
    colour: '#A8782A',
    description:
      'Oversees broiler production, animal health and quality across CEMS poultry operations.',
    head: 'Dr Inam',
    headTitle: 'Head of CEMS Poultry',
    members: [],
    staff: [30, 'people across poultry operations'],
  },
  {
    slug: 'bd',
    name: 'Business Development & Marketing',
    short: 'BD & Marketing',
    group: 'corp',
    colour: '#F08A4B',
    description: 'Leads new business, partnerships and the CEMS brand across all five businesses.',
    head: 'Muhammad Umer Khan',
    headTitle: 'Head of Business Development & Marketing',
    members: [
      ['Umaima Iftikhar', 'Systems & Marketing Associate'],
      ['Fatima Mustafa', 'Systems & Marketing Associate'],
    ],
  },
  {
    slug: 'sys',
    name: 'Systems & Automations',
    short: 'Systems',
    group: 'corp',
    colour: '#7D8B99',
    description:
      'Builds the digital systems and automation that keep CEMS teams and sites connected.',
    head: 'Noor Ul Huda',
    headTitle: 'Head of Systems & Automations',
    members: [
      ['Asim Safeer', 'Systems & IT Officer'],
      ['Umaima Iftikhar', 'Systems & Marketing Associate'],
      ['Fatima Mustafa', 'Systems & Marketing Associate'],
    ],
  },
  {
    slug: 'fin',
    name: 'Finance & Accounts',
    short: 'Finance',
    group: 'corp',
    colour: '#5E6B5A',
    description: 'Manages the finances, accounts and reporting of the CEMS group.',
    head: 'Obaid',
    headTitle: 'Head of Finance & Accounts',
    members: [],
    staff: [2, 'team members in Finance & Accounts'],
  },
]

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString()

export async function seedTeamAndCareers(payload: Payload, { upsert, ctx, biz }: Deps) {
  const published = { _status: 'published' }

  // People first (without their units), then units, then the people's units.
  const personIds = new Map<string, number>()
  const person = async (name: string, title: string, extra: Record<string, unknown> = {}) => {
    const row = await upsert(
      payload,
      'people',
      { name: { equals: name } },
      { name, title, ...extra, _status: 'published' },
    )
    personIds.set(name, row.id)
    return row.id
  }
  await person('Engr Ghulam Mustafa', 'Director', { isLeader: true })
  await person('Engr Taimur Ahmad', 'Chief Executive Officer', { isLeader: true })
  for (const u of UNITS) {
    await person(u.head, u.headTitle, { isLeader: true })
    for (const [name, title] of u.members) await person(name, title)
  }

  const unitIds = new Map<string, number>()
  for (const [index, u] of UNITS.entries()) {
    const row = await upsert(
      payload,
      'units',
      { slug: { equals: u.slug } },
      {
        name: u.name,
        shortName: u.short,
        slug: u.slug,
        group: u.group,
        business: u.group === 'biz' ? biz[u.slug] : null,
        accentColour: u.colour,
        description: u.description,
        head: personIds.get(u.head),
        headTitle: u.headTitle,
        staffCount: u.staff?.[0] ?? 0,
        staffLabel: u.staff?.[1] ?? '',
        order: index + 1,
      },
    )
    unitIds.set(u.slug, row.id)
  }
  const membership = new Map<string, number[]>()
  for (const u of UNITS)
    for (const [name] of u.members)
      membership.set(name, [...(membership.get(name) ?? []), unitIds.get(u.slug) as number])
  for (const [name, ids] of membership) {
    await payload.update({
      collection: 'people',
      id: personIds.get(name) as number,
      data: { units: ids, _status: 'published' } as never,
      overrideAccess: true,
      context: ctx,
    })
  }

  // Figures the Team hero refers to (the leader and unit counts are computed on the page).
  const stats = await payload.findGlobal({ slug: 'stats', depth: 0, overrideAccess: true })
  const items = new Map((stats.items ?? []).map((item) => [item.key, item]))
  for (const [key, label, value, display] of [
    ['team-leaders', 'leaders', 10, '10'],
    ['team-units', 'businesses and functions', 8, '8'],
  ] as const) {
    if (!items.has(key))
      items.set(key, { key, label, value, display, source: 'Seed data' } as never)
  }
  await payload.updateGlobal({
    slug: 'stats',
    data: { items: [...items.values()] } as never,
    overrideAccess: true,
    context: ctx,
  })

  await payload.updateGlobal({
    slug: 'team-page',
    overrideAccess: true,
    context: ctx,
    data: {
      hero: {
        title: 'Every gear',
        titleAccent: 'in the machine.',
        lead: 'Engineers, managers and specialists across five businesses and three company-wide functions, led from our head office in Peshawar.',
      },
      figures: ['team-leaders', 'team-units', 'headcount'].map((stat) => ({ figure: { stat } })),
      leadership: {
        eyebrow: 'Leadership',
        heading: 'The people who lead',
        lead: 'The director, the chief executive and the heads of our businesses and functions. Select a card to see what each one leads.',
      },
      director: personIds.get('Engr Ghulam Mustafa'),
      ceo: personIds.get('Engr Taimur Ahmad'),
      organogram: {
        eyebrow: 'Organisation',
        heading: 'How we are organised',
        lead: 'The chief executive oversees five businesses and three company-wide functions. Select a gear to see who leads it and who works in it.',
      },
      everyone: {
        eyebrow: 'Everyone',
        heading: 'Everyone at CEMS',
        lead: 'One dot for each person in the company. Select a leader to light up the people they lead.',
      },
      join: {
        heading: 'Want to be part of the machine?',
        text: 'See who we are hiring, or send us a general application.',
        button: { label: 'See open positions', href: '/careers' },
      },
      ...published,
    } as never,
  })

  await payload.updateGlobal({
    slug: 'careers-page',
    overrideAccess: true,
    context: ctx,
    data: {
      hero: {
        title: 'Build things that',
        titleAccent: 'keep running.',
        lead: 'Join engineers, operators and hosts who look after power, water, buildings and people across Pakistan.',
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
      autoReplyWording: 'We read every application and reply within ten working days.',
      cta: {
        heading: 'Not sure where you fit?',
        text: 'Write to us and tell us what you do best.',
        button: { label: 'Contact us', href: '/contact' },
      },
      ...published,
    } as never,
  })

  const lexical = (text: string) => lexicalFromParagraphs([text])
  const jobs: [string, string, string, boolean, string | null][] = [
    ['Electrical Engineer', 'energy', 'Peshawar', true, null],
    ['Hotel Front Desk Associate', 'hospitality', 'Kalam', true, day(60)],
    ['Closed Engineer Role', 'mep', 'Peshawar', true, day(-3)],
    ['Paused Accountant Role', 'om', 'Peshawar', false, null],
  ]
  for (const [title, kind, location, open, closes] of jobs) {
    await upsert(
      payload,
      'jobs',
      { title: { equals: title } },
      {
        title,
        business: biz[kind],
        location,
        type: 'full-time',
        open,
        closes,
        description: lexical(
          `${title}: design, build and look after real systems with a small, steady team. Experience in the field is welcome; the desire to learn matters more.`,
        ),
        ...published,
      },
    )
  }
}
