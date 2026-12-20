/**
 * Content for the Home, About and business (Energy, MEP, O&M) pages, for Playwright and for looking at the pages on a throwaway
 * database. Small and complete: every section of both pages has something to show. Idempotent
 * (records are found by a stable key and rewritten) and uses only images shipped in /public/brand,
 * so it needs no storage bucket.
 *
 *   pnpm seed:pages
 *
 * REFUSES to run on production, Vercel or a hosted database (src/lib/seedGuard.ts), like seed:test.
 * Use a database of its own (for example `cems_e2e`), not `cems_dev`: the importer tests expect a database
 * without Home and About content and fail when it has some.
 * The real content comes from `pnpm migrate:content` (Phase 3), not from here.
 */
import 'dotenv/config'

import { sql } from '@payloadcms/db-postgres'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { join } from 'node:path'

import config from '@payload-config'
import { assertSafeToSeed } from '../src/lib/seedGuard'
import { seedBusinessPages } from './lib/seedBusinesses'
import { seedContactPage } from './lib/seedContact'
import { seedTeamAndCareers } from './lib/seedTeam'
import { seedProjectPages } from './lib/seedProjects'
import { seedVenuePages } from './lib/seedVenues'

assertSafeToSeed({
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: process.env.VERCEL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  DATABASE_URI: process.env.DATABASE_URI,
  CI: process.env.CI,
})

const ctx = { disableRevalidate: true }
const P = 'Pages: '

type Execute = { execute: (query: unknown) => Promise<{ rows: Record<string, unknown>[] }> }

const BRAND = [
  'cems-gear',
  'cems-energy-dark',
  'cems-energy',
  'cems-mep',
  'cems-om',
  'cems-hospitality',
  'cems-poultry',
  'cems-logo-white',
] as const

async function media(payload: Payload): Promise<Record<string, number>> {
  const db = (payload.db as unknown as { drizzle: Execute }).drizzle
  const ids: Record<string, number> = {}
  for (const name of BRAND) {
    const file = `${name}.png`
    const meta = await sharp(join(process.cwd(), 'public/brand', file)).metadata()
    // The storage plugin builds a media URL as R2_PUBLIC_URL + "/" + filename. With R2_PUBLIC_URL set to
    // the site's own origin (CI does this), "brand/x.png" resolves to the file shipped in /public/brand.
    const filename = `brand/${file}`
    const url = `/brand/${file}`
    const found = await db.execute(sql`SELECT "id" FROM "media" WHERE "filename" = ${filename}`)
    const existing = found.rows[0] as { id: number } | undefined
    if (existing) {
      await db.execute(
        sql`UPDATE "media" SET "url" = ${url}, "width" = ${meta.width}, "height" = ${meta.height} WHERE "id" = ${existing.id}`,
      )
      ids[name] = existing.id
      continue
    }
    const created = await db.execute(sql`
      INSERT INTO "media" ("alt", "rights", "credit", "filename", "mime_type", "filesize", "url", "width", "height", "updated_at", "created_at")
      VALUES (${`${P}${name}`}, 'own', 'CEMS', ${filename}, 'image/png', 1000, ${url}, ${meta.width}, ${meta.height}, now(), now())
      RETURNING "id"`)
    ids[name] = (created.rows[0] as { id: number }).id
  }
  return ids
}

async function upsert(
  payload: Payload,
  collection: Parameters<Payload['find']>[0]['collection'],
  where: Record<string, unknown>,
  data: Record<string, unknown>,
): Promise<{ id: number }> {
  const found = await payload.find({
    collection,
    where: where as never,
    limit: 1,
    depth: 0,
    overrideAccess: true,
    draft: false,
  })
  const doc = found.docs[0] as { id: number } | undefined
  if (doc) {
    return (await payload.update({
      collection,
      id: doc.id,
      data: data as never,
      overrideAccess: true,
      context: ctx,
    })) as { id: number }
  }
  return (await payload.create({
    collection,
    data: data as never,
    overrideAccess: true,
    context: ctx,
  })) as { id: number }
}

const square = (x: number, y: number, size = 60) => `m ${x},${y} ${size},0 0,${size} -${size},0 z`

async function main() {
  const payload = await getPayload({ config })
  const m = await media(payload)
  const published = { _status: 'published' }

  // Businesses: one per kind. A business of that kind that already exists is reused and updated.
  const kinds = [
    ['energy', 'CEMS Energy', 'cems-energy-dark', 'cems-energy'],
    ['mep', 'CEMS MEP', 'cems-mep', null],
    ['om', 'CEMS O&M', 'cems-om', null],
    ['hospitality', 'CEMS Hospitality', 'cems-hospitality', null],
    ['poultry', 'CEMS Poultry', 'cems-poultry', null],
  ] as const
  const biz: Record<string, number> = {}
  for (const [i, [kind, name, light, dark]] of kinds.entries()) {
    const existing = await payload.find({
      collection: 'businesses',
      where: { and: [{ kind: { equals: kind } }, { _status: { equals: 'published' } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const data = {
      kind,
      name: existing.docs[0]?.name ?? name,
      shortName: kind === 'om' ? 'O&M' : name.replace('CEMS ', ''),
      logoLight: m[light],
      ...(dark ? { logoDark: m[dark] } : {}),
      cardImage: m['cems-gear'],
      cardDescription: `The ${name} card description, a sentence or two long.`,
      aboutDescription: `The ${name} description on the About page.`,
      order: (i + 1) * 10,
      ...published,
    }
    const doc = existing.docs[0]
      ? await payload.update({
          collection: 'businesses',
          id: existing.docs[0].id,
          data: data as never,
          overrideAccess: true,
          context: ctx,
        })
      : await payload.create({
          collection: 'businesses',
          data: data as never,
          overrideAccess: true,
          context: ctx,
        })
    biz[kind] = (doc as { id: number }).id
  }

  // Goals, issuers, recognition, clients, milestones.
  const goals: Record<number, number> = {}
  for (const [number, name, colour] of [
    [7, 'Affordable and clean energy', '#fcc30b'],
    [11, 'Sustainable cities and communities', '#fd9d24'],
    [13, 'Climate action', '#3f7e44'],
  ] as const) {
    const doc = await upsert(
      payload,
      'sdgs',
      { number: { equals: number } },
      {
        number,
        name,
        colour,
        icon: m['cems-gear'],
        showOnHome: true,
        order: number,
      },
    )
    goals[number] = doc.id
  }
  const issuers: Record<string, number> = {}
  for (const [key, label] of [
    ['pages-tp', `${P}TransPeshawar`],
    ['pages-un', `${P}UNHCR`],
  ] as const) {
    issuers[key] = (await upsert(payload, 'issuers', { key: { equals: key } }, { key, label })).id
  }
  for (let i = 1; i <= 4; i += 1) {
    await upsert(
      payload,
      'recognitions',
      { title: { equals: `${P}Certificate ${i}` } },
      {
        issuer: issuers[i % 2 === 0 ? 'pages-un' : 'pages-tp'],
        title: `${P}Certificate ${i}`,
        period: `202${i}`,
        sortDate: `202${i}-01-01T00:00:00.000Z`,
        image: m['cems-gear'],
        description: 'Awarded for the work described.',
        order: i * 10,
        ...published,
      },
    )
  }
  for (let i = 1; i <= 8; i += 1) {
    await upsert(
      payload,
      'clients',
      { name: { equals: `${P}Client ${i}` } },
      {
        name: `${P}Client ${i}`,
        logo: i === 4 ? undefined : m['cems-logo-white'],
        wordmarkOnly: i === 4,
        wide: i === 2,
        showInBanner: true,
        order: i,
      },
    )
  }
  for (const [i, year] of [2017, 2020, 2024].entries()) {
    await upsert(
      payload,
      'milestones',
      { title: { equals: `${P}Milestone ${year}` } },
      {
        year: String(year),
        sortYear: year,
        title: `${P}Milestone ${year}`,
        text: 'What happened in this year.',
        major: i === 0,
        showOnAbout: true,
      },
    )
  }

  // Map: a handful of districts and six outreach places in three provinces.
  const districts: Record<string, number> = {}
  const shapes: [string, string, number, number][] = [
    ['peshawar', 'kp', 900, 400],
    ['swat', 'kp', 1000, 340],
    ['quetta', 'bl', 700, 700],
    ['chaman', 'bl', 640, 640],
    ['karachi', 'sd', 800, 1200],
    ['lahore', 'pj', 1100, 600],
  ]
  for (const [code, province, x, y] of shapes) {
    districts[code] = (
      await upsert(
        payload,
        'districts',
        { code: { equals: code } },
        {
          code,
          name: code.charAt(0).toUpperCase() + code.slice(1),
          province,
          centroidX: x + 30,
          centroidY: y + 30,
          path: square(x, y),
        },
      )
    ).id
  }
  for (const [i, [code, province]] of shapes.entries()) {
    await upsert(
      payload,
      'locations',
      { name: { equals: `${P}${code}` } },
      {
        name: `${P}${code}`,
        province,
        districts: [districts[code]],
        highlights: i % 2 === 0 ? [{ text: `Work in ${code}` }] : [],
        outreach: true,
        order: (i + 1) * 10,
      },
    )
  }

  // Featured projects.
  await upsert(
    payload,
    'projects',
    { slug: { equals: 'pages-solar' } },
    {
      title: `${P}Solar for facilities`,
      slug: 'pages-solar',
      generateSlug: false,
      businesses: [biz.energy],
      figure: { value: '5.2', suffix: ' MW', label: 'of solar' },
      featuredOnHome: true,
      homeCard: {
        order: 1,
        kicker: 'CEMS Energy',
        title: 'Solar for facilities',
        text: 'A short paragraph about the project.',
        bigStat: { value: '5.2 MW', label: 'of solar' },
        facts: [{ value: '92', label: 'facilities' }],
      },
      ...published,
    },
  )
  await upsert(
    payload,
    'projects',
    { slug: { equals: 'pages-pumps' } },
    {
      title: `${P}Pumping stations`,
      slug: 'pages-pumps',
      generateSlug: false,
      businesses: [biz.mep],
      figure: { value: '2', suffix: '', label: 'stations' },
      featuredOnHome: true,
      photos: [{ photo: m['cems-gear'] }],
      homeCard: {
        order: 2,
        kicker: 'CEMS MEP',
        title: 'Pumping stations',
        text: 'Another paragraph.',
      },
      ...published,
    },
  )

  // Figures: merged by key, so figures already in the database stay.
  const stats = await payload.findGlobal({ slug: 'stats', depth: 0, overrideAccess: true })
  const items = new Map((stats.items ?? []).map((item) => [item.key, item]))
  for (const [key, label, value, display] of [
    ['headcount', 'people working across our five businesses', 320, '320+'],
    ['mep-projects', 'building services projects', 100, '100+'],
    ['solar-mw', 'of solar power', 5.2, '5.2 MW'],
    ['brt-journeys', 'passenger journeys through the end of 2024', 300, '300M+'],
    ['brt-commuters', 'commuters on a busy day', 345000, '345,000+'],
    ['brt-staff', 'CEMS staff working on the BRT', 250, '250'],
    ['outreach-areas', 'areas reached', 25, '25'],
    ['co2-solar', 'CO2 avoided a year', 5800, '5,800 t'],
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

  const section = (eyebrow: string, heading: string, lead: string) => ({ eyebrow, heading, lead })
  const row = (stat: string) => ({ figure: { stat } })
  await payload.updateGlobal({
    slug: 'home',
    overrideAccess: true,
    context: ctx,
    data: {
      hero: {
        eyebrow: 'Creative Engineering & Management Services',
        title: 'We design it, build it and',
        titleAccent: 'keep it running.',
        lead: 'An engineering and management company based in Peshawar.',
        primaryButton: { label: 'Explore our businesses', href: '#businesses' },
        secondaryButton: { label: 'See our work', href: '#projects' },
      },
      slides: [
        { image: m['cems-gear'], title: 'First slide', caption: 'First caption' },
        { image: m['cems-energy-dark'], title: 'Second slide', caption: 'Second caption' },
        { image: m['cems-mep'], title: 'Third slide', caption: 'Third caption' },
      ],
      businesses: section(
        'Our businesses',
        'Five businesses, one standard',
        'Each has its own team.',
      ),
      figures: ['headcount', 'mep-projects', 'solar-mw', 'brt-journeys'].map(row),
      numbersHeading: { heading: 'CEMS in numbers' },
      who: section('Who we are', 'An engineering company', 'CEMS started as a consultancy.'),
      whoImage: m['cems-gear'],
      whoLink: { label: 'Read our story →', href: '/about' },
      projects: {
        ...section('Featured work', 'Selected projects', 'A few of our projects.'),
        button: { label: 'View all projects', href: '/projects' },
      },
      spotlight: {
        eyebrow: 'Spotlight',
        heading: 'Keeping the BRT moving',
        text: 'Since 2020 our teams have operated it.',
        image: m['cems-gear'],
        figures: ['brt-journeys', 'brt-commuters', 'brt-staff'].map(row),
        button: { label: 'Discover CEMS O&M', href: '/businesses/om' },
      },
      ventures: {
        ...section('Our own ventures', 'Businesses we own and run', 'Two businesses of our own.'),
        items: [
          { business: biz.hospitality, title: 'Florid Hotel Kalam', text: 'A mountain hotel.' },
          { business: biz.poultry, title: 'CEMS Poultry', text: 'Broiler sheds.' },
        ],
      },
      recognition: section('Recognition', 'Recognised by our clients', 'Select a certificate.'),
      clients: section('Clients', 'Trusted by organisations', 'We work for many.'),
      sdgs: section(
        'Our contribution',
        'Supporting the UN goals',
        'Our work contributes to goals.',
      ),
      cta: {
        heading: "Let's build something together",
        text: 'Tell us about your project.',
        button: { label: 'Contact us', href: '/contact' },
      },
      ...published,
    } as never,
  })

  await payload.updateGlobal({
    slug: 'about',
    overrideAccess: true,
    context: ctx,
    data: {
      hero: {
        title: 'Five businesses.',
        titleAccent: 'One engineering mind.',
        lead: 'A Peshawar-based group.',
      },
      figures: ['brt-journeys', 'solar-mw', 'outreach-areas', 'headcount'].map(row),
      who: {
        heading: 'Who we are',
        intro: 'CEMS aims to lead.',
        paragraphs: [{ text: 'A multidisciplinary company.' }],
        visionHeading: 'Our vision',
        vision: 'To lead into an era of innovation.',
        missionHeading: 'Our mission',
        missionIntro: 'We aim for excellence through:',
        mission: [{ text: 'Partnership for progress' }, { text: 'Precision in design' }],
      },
      valuesSection: section('', 'Our values', 'Five principles.'),
      values: [
        {
          icon: 'integrity',
          title: 'Integrity',
          text: 'We do what we say.',
          example: 'Clear reporting.',
          showOnHome: true,
        },
        {
          icon: 'sustainability',
          title: 'Sustainability',
          text: 'We design for the long term.',
          example: '5.2 MW of solar.',
          showOnHome: true,
        },
        {
          icon: 'excellence',
          title: 'Excellence',
          text: 'One high standard.',
          example: '',
          showOnHome: false,
        },
      ],
      businesses: section('', 'Our businesses', 'Five specialist companies.'),
      journey: section('', 'Our journey', ''),
      outreach: section('', 'Our outreach', 'We have delivered projects in {areas} areas.'),
      provinces: [
        { province: 'kp', summary: 'Khyber Pakhtunkhwa summary.' },
        { province: 'bl', summary: 'Balochistan summary.' },
      ],
      impactSection: section('', 'Our impact', 'Select a goal.'),
      impact: ['solar-mw', 'co2-solar', 'brt-journeys', 'headcount'].map((key, i) => ({
        ...row(key),
        business: biz[['energy', 'energy', 'om', 'mep'][i] as string],
      })),
      sdgContributions: [
        { sdg: goals[7], text: 'Solar for facilities.', business: biz.energy },
        { sdg: goals[11], text: 'The BRT.', business: biz.om },
        { sdg: goals[13], text: 'Avoided emissions.', business: biz.energy },
      ],
      defaultSdg: goals[7],
      cta: {
        heading: 'Want to know more?',
        text: 'Talk to our team.',
        button: { label: 'Talk to our team', href: '/contact' },
      },
      ...published,
    } as never,
  })

  // The Energy, MEP and O&M pages (Phase 5).
  await seedBusinessPages(payload, { m, biz, goals, districts, upsert, ctx })

  // The Hospitality and Poultry pages (Phase 6).
  await seedVenuePages(payload, { m, biz, upsert, ctx })

  // The Contact page (Phase 8).
  await seedContactPage(payload, { upsert, ctx })

  // The Team and Careers pages (Phase 8).
  await seedTeamAndCareers(payload, { upsert, ctx, biz })

  // Projects, case studies and documents (Phase 7).
  await seedProjectPages(payload, { m, biz, upsert, ctx })

  // Rows from an earlier version of this script that used another filename.
  const db = (payload.db as unknown as { drizzle: Execute }).drizzle
  await db
    .execute(sql`DELETE FROM "media" WHERE "filename" LIKE 'pages-seed-%'`)
    .catch(() => undefined)

  // A global has no row until it is first read. The build renders pages in parallel, and several
  // of them read the Solar estimator at once; on an empty database that race made the Energy page
  // a 404 in the build. Create the row now, in order.
  await payload.findGlobal({ slug: 'solar-estimator', depth: 0 })

  console.log('seed:pages OK')
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
