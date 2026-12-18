/* eslint-disable @typescript-eslint/no-explicit-any -- seed data is written as plain objects and checked by Payload on save */
/**
 * Test content for /projects, the project pages and the case-study pages: 40 projects with the awkward
 * cases (no year, no client, two business tags, a project with only the minimum fields, 2x and 3x long
 * titles, a programme with sites, a flagship with a figure), five case studies (one with tiles, one
 * with no picture, one that lists two businesses), three published and redaction-checked documents
 * with real tiny PDFs, and one unredacted draft that must never show. Called from seed-pages.ts.
 * Throwaway databases only.
 *
 * The PDFs are written to public/documents/ (git-ignored). With R2_PUBLIC_URL set to the site's own
 * address a document's URL (R2_PUBLIC_URL/documents/<file>) resolves to that file, so no bucket is needed.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { sql } from '@payloadcms/db-postgres'
import { PDFDocument, StandardFonts } from 'pdf-lib'
import type { Payload } from 'payload'

import { lexicalFromParagraphs } from './migrate/richtext'

type Upsert = (
  payload: Payload,
  collection: any,
  where: Record<string, unknown>,
  data: Record<string, unknown>,
) => Promise<{ id: number }>

type Deps = {
  m: Record<string, number>
  biz: Record<string, number>
  upsert: Upsert
  ctx: { disableRevalidate: boolean }
}

const published = { _status: 'published' }
const SECTORS = [
  'healthcare',
  'commercial',
  'residential',
  'public-buildings',
  'transport',
  'industry',
] as const
const REGIONS = ['kp', 'pj', 'bl', 'sd', 'ict', 'sa'] as const
const CLIENTS = ['Lalazar Group', 'AFKAR Consultants', 'Mimar Associates', 'Mascot Builders']

async function makePdf(pages: number, label: string): Promise<Buffer> {
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  for (let i = 1; i <= pages; i += 1) {
    const page = pdf.addPage([420, 595])
    page.drawText(`${label} (page ${i} of ${pages})`, { x: 40, y: 540, size: 14, font })
  }
  return Buffer.from(await pdf.save())
}

export async function seedProjectPages(payload: Payload, d: Deps): Promise<void> {
  const { m, biz, upsert, ctx } = d
  const title = (value: string) => ({ title: { equals: value } })

  // ---- stats the Projects page reads that other seeds do not add -------------------------------------
  const stats = await payload.findGlobal({ slug: 'stats', depth: 0, overrideAccess: true })
  const items = [...(stats.items ?? [])]
  if (!items.some((item) => item.key === 'countries')) {
    items.push({
      key: 'countries',
      label: 'countries with CEMS projects',
      value: 3,
      display: '3',
      source: 'Seed data',
    } as never)
    await payload.updateGlobal({
      slug: 'stats',
      data: { items } as never,
      overrideAccess: true,
      context: ctx,
    })
  }

  // ---- projects --------------------------------------------------------------------------------------
  const ids: Record<string, number> = {}
  const project = async (name: string, data: Record<string, unknown>) => {
    const doc = await upsert(payload, 'projects', title(name), {
      title: name,
      ...published,
      ...data,
    })
    ids[name] = doc.id
    return doc.id
  }
  const scope = (text: string) => lexicalFromParagraphs([text])

  await project('Gabral Kalam Hydropower Plant', {
    businesses: [biz.energy, biz.mep],
    client: 'PEDO',
    place: 'Kalam, Swat',
    regions: ['kp'],
    year: 2021,
    sector: 'hydropower',
    flagship: true,
    figure: { value: '11.8', suffix: ' MW', label: 'plant capacity' },
    scope: scope('Auxiliary systems for the powerhouse, designed for a mountain site.'),
  })
  await project('Daral Khwar Hydropower Plant', {
    businesses: [biz.energy, biz.mep],
    client: 'PEDO',
    place: 'Bahrain, Swat',
    regions: ['kp'],
    year: 2019,
    sector: 'hydropower',
  })
  await project('Karora Hydropower Plant', {
    businesses: [biz.energy, biz.mep],
    client: 'PEDO',
    regions: ['kp'],
    sector: 'hydropower',
  })
  await project('Solar for 92 health and education facilities', {
    businesses: [biz.energy],
    client: 'UNHCR',
    regions: ['kp', 'bl'],
    year: 2025,
    sector: 'humanitarian',
    flagship: true,
    programme: true,
    figure: { value: '5.2', suffix: ' MW', label: 'of solar' },
    scope: scope('Solar power for 16 health facilities and 76 schools.'),
    sites: [{ name: 'Pak-Afghan Dosti Hospital, Chaman' }, { name: 'University of Balochistan' }],
    photos: [{ photo: m['cems-gear'], caption: 'A rooftop array' }],
  })
  await project('Peshawar BRT: generators and pumps', {
    businesses: [biz.om],
    client: 'TransPeshawar',
    place: 'Peshawar',
    regions: ['kp'],
    year: 2023,
    yearLabel: '2023 to 2025',
    sector: 'transport',
    flagship: true,
    figure: { value: '300', suffix: 'M+', label: 'journeys' },
  })
  await project('Florid Hotel Kalam', {
    businesses: [biz.hospitality],
    place: 'Kalam, Swat',
    regions: ['kp'],
    year: 2023,
    sector: 'own-operations',
    flagship: true,
    scope: scope('A solar-powered hotel in the mountains.'),
  })
  await project('Poultry farm, Naguman', {
    businesses: [biz.poultry],
    place: 'Peshawar',
    regions: ['kp'],
    year: 2024,
    sector: 'own-operations',
  })
  await project('Only the minimum', { businesses: [biz.mep], sector: 'healthcare' })
  await project(`Long title ${'with a great many words '.repeat(2)}for a hospital`, {
    businesses: [biz.mep],
    sector: 'healthcare',
    year: 2018,
  })
  await project(`Very long title ${'with a great many more words '.repeat(3)}for a stadium`, {
    businesses: [biz.mep],
    sector: 'public-buildings',
    year: 2020,
  })
  await project('Café Zürich Residence', {
    businesses: [biz.mep],
    place: 'Peshawar',
    regions: ['kp'],
    year: 2022,
    yearLabel: '2022 to 2023',
    sector: 'residential',
  })
  for (let i = 1; i <= 29; i += 1) {
    const n = String(i).padStart(2, '0')
    await project(`MEP project ${n}`, {
      businesses: [biz.mep],
      client: i % 3 === 0 ? CLIENTS[i % CLIENTS.length] : undefined,
      place: i % 2 === 0 ? `Place ${n}` : undefined,
      regions: [REGIONS[i % REGIONS.length]],
      year: i % 4 === 0 ? 2017 + (i % 9) : undefined,
      sector: SECTORS[i % SECTORS.length],
      scope: i % 5 === 0 ? scope(`Building services design for project ${n}.`) : undefined,
    })
  }

  // ---- documents: three that may show, one that must not --------------------------------------------
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<unknown> } })
    .drizzle
  mkdirSync(join(process.cwd(), 'public/documents'), { recursive: true })
  const docs: [string, string, string, string, number, boolean][] = [
    [
      'Work order: Solar for health and education',
      'UNHCR',
      'Solar for 92 health and education facilities',
      'task-order',
      3,
      true,
    ],
    ['Work order: Hospital in Turbat', 'Lalazar Group', 'MEP project 04', 'work-order', 1, true],
    ['Certificate: Hospital works', 'AFKAR Consultants', 'MEP project 08', 'certificate', 2, true],
    ['Unredacted scan (must stay private)', 'Nobody', 'MEP project 12', 'work-order', 5, false],
  ]
  for (const [index, [name, issuer, projectTitle, type, pages, ok]] of docs.entries()) {
    const filename = `seed-document-${index + 1}.pdf`
    const bytes = await makePdf(pages, name)
    writeFileSync(join(process.cwd(), 'public/documents', filename), bytes)
    const projectId = ids[projectTitle]
    await db.execute(sql`DELETE FROM "documents" WHERE "filename" = ${filename}`)
    await db.execute(sql`
      INSERT INTO "documents" ("title", "project_id", "type", "issuer", "issued_month", "page_count",
        "redaction_checked", "redaction_checked_at", "internal_notes", "filename", "mime_type", "filesize",
        "url", "_status", "updated_at", "created_at")
      VALUES (${name}, ${projectId}, ${type}::enum_documents_type, ${issuer}, ${`2025-0${index + 1}-01T00:00:00Z`}, ${pages},
        ${ok}, ${ok ? new Date().toISOString() : null}, 'Seed fixture', ${filename}, 'application/pdf', ${bytes.length},
        ${`/documents/${filename}`}, ${ok ? 'published' : 'draft'}::enum_documents_status, now(), now())`)
  }

  // ---- case studies ----------------------------------------------------------------------------------
  const figures = (rows: [string, string, string][]) =>
    rows.map(([value, suffix, label]) => ({ value, suffix, label }))
  const stages = [
    { label: 'Challenge', text: 'The site had no reliable power.' },
    { label: 'What we did', text: 'We surveyed, designed and built.' },
    { label: 'Result', text: 'The site now runs on its own solar.' },
  ]
  const cases: [string, string, number, Record<string, unknown>][] = [
    [
      'Solar power for 92 schools and health centres',
      'UNHCR solarisation',
      10,
      {
        business: biz.energy,
        relatedProject: ids['Solar for 92 health and education facilities'],
        tiles: [
          { label: 'Health', count: 16, tone: 'primary' },
          { label: 'Education', count: 76, tone: 'dark' },
        ],
        figures: figures([
          ['92', '', 'facilities'],
          ['5.2', ' MW', 'of solar'],
          ['5,800', ' t', 'CO2 avoided a year'],
        ]),
      },
    ],
    [
      'Keeping the Peshawar BRT running',
      'Peshawar BRT',
      20,
      {
        business: biz.om,
        relatedProject: ids['Peshawar BRT: generators and pumps'],
        image: m['cems-om'],
        figures: figures([
          ['300', 'M+', 'journeys'],
          ['3', ' of 3', 'contracts'],
          ['250', '', 'staff'],
        ]),
      },
    ],
    [
      'Building services from Peshawar to Riyadh',
      'King Khalid Airport',
      30,
      { business: biz.mep, image: m['cems-mep'], figures: figures([['17', '', 'hospitals']]) },
    ],
    [
      'Engineering for nine hydropower plants',
      'Hydropower',
      40,
      {
        business: biz.energy,
        image: m['cems-energy-dark'],
        figures: figures([['599', ' MW', 'auxiliary systems designed']]),
      },
    ],
    [
      'Our own businesses run on our own solar',
      'Our hotel and farms',
      50,
      {
        business: biz.hospitality,
        relatedProject: ids['Florid Hotel Kalam'],
        projectFilter: [biz.hospitality, biz.poultry],
        image: m['cems-hospitality'],
        figures: figures([
          ['768,000', '', 'birds a year'],
          ['193', ' kW', 'of our own solar'],
        ]),
      },
    ],
  ]
  for (const [name, tab, order, extra] of cases) {
    await upsert(payload, 'case-studies', title(name), {
      title: name,
      tabLabel: tab,
      order,
      facts: [{ label: 'Client', value: 'A client' }],
      intro: lexicalFromParagraphs([`${name}: a short introduction to the story.`]),
      stages,
      ...published,
      ...extra,
    })
  }

  // ---- the Projects page copy ------------------------------------------------------------------------
  const section = (eyebrow: string, heading: string, lead: string) => ({ eyebrow, heading, lead })
  await payload.updateGlobal({
    slug: 'projects-page',
    data: {
      hero: {
        title: 'Projects that make a lasting difference.',
        lead: 'From solar power for schools to a city bus line, these are the projects behind CEMS.',
        primaryButton: { label: 'Read the case studies', href: '#cases' },
        secondaryButton: { label: 'Explore all projects', href: '#explore' },
      },
      figures: ['mep-projects', 'solar-mw', 'brt-journeys', 'countries'].map((stat) => ({
        figure: { stat },
      })),
      portfolio: {
        eyebrow: 'Our portfolio at a glance',
        totalLabel: 'projects and programmes listed on this page',
        note: 'Select a business to filter the list. Some entries are programmes that cover many sites.',
      },
      clients: section(
        'Clients and partners',
        'Trusted by the organisations we serve',
        'We work for many.',
      ),
      caseStudies: section(
        'Case studies',
        'Five stories that show what CEMS does',
        'One story for each business.',
      ),
      explorer: section(
        'All projects',
        'Explore every project',
        'Filter by business, sector, region or year.',
      ),
      documents: {
        ...section(
          'Work orders',
          'Work orders and certificates',
          'Copies of what our clients issued.',
        ),
        browseLabel: 'Browse work orders',
      },
      growth: {
        ...section(
          'By year and region',
          '{YearsWord} years of growth, {countriesWord} countries',
          'Bars show projects with a known start year.',
        ),
        regionsHeading: 'Where the work is',
      },
      growthCaveat: '{missing} of {total} projects have no recorded year and are not shown here.',
      recognition: {
        heading: 'Recognised by our clients',
        lead: 'Certificates from the people we work for.',
        button: { label: 'See our recognition', href: '/#recognition' },
      },
      cta: {
        heading: 'Have a project in mind?',
        text: 'Tell us what you are planning.',
        button: { label: 'Start a project', href: '/contact#enquiry' },
      },
      ...published,
    } as never,
    overrideAccess: true,
    context: ctx,
  })
}
