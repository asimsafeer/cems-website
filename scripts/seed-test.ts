/**
 * Minimal fixtures for the Playwright and integration tests: zero, one and many of each shape, plus
 * long-text variants (2x and 3x the normal length). Idempotent: every fixture is titled "Seed: ...",
 * and a re-run removes the old ones first.
 *
 *   pnpm seed:test
 *
 * REFUSES to run when NODE_ENV=production, on Vercel, or when DATABASE_URI is not a local/CI host
 * (src/lib/seedGuard.ts). Never point it at Neon.
 *
 * Fixtures (variant: what it is for)
 *   businesses   5, one per kind; "mep" has 2x long text, "om" 3x
 *   projects     1 flagship with figure, 30 "many", 1 at 2x and 1 at 3x title length, 1 with no
 *                year and no client, 1 draft that must stay private
 *   case-studies 1
 *   documents    0 published (the zero case) and 1 unredacted draft
 *   people       1 leader and 12 others; units 3
 *   others       sdgs 3, issuers 2, recognitions 2, clients 4 (1 name only, 1 not allowed in the banner),
 *                milestones 3, faqs 3 (one long), stats 5 (one long, one waiting for confirmation),
 *                rooms 2 (one with no photos), reviews 1, farms 0
 */
import 'dotenv/config'

import { sql } from '@payloadcms/db-postgres'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { assertSafeToSeed } from '../src/lib/seedGuard'

assertSafeToSeed({
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: process.env.VERCEL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  DATABASE_URI: process.env.DATABASE_URI,
  CI: process.env.CI,
})

const PREFIX = 'Seed: '
const NORMAL = 'Solar for a district hospital'
const TWICE = `${NORMAL} with a much longer title that keeps going to test wrapping in cards and lists`
const THRICE = `${TWICE} and then carries on for a third time so that the text is three times as long as usual`

const ctx = { disableRevalidate: true }

type Execute = { execute: (query: unknown) => Promise<{ rows: { id: number }[] }> }

async function clear(payload: Payload) {
  // Children first, so delete guards (documents and case studies use projects) do not trip.
  const byTitle: [Parameters<Payload['delete']>[0]['collection'], string][] = [
    ['documents', 'title'],
    ['case-studies', 'title'],
    ['projects', 'title'],
    ['reviews', 'name'],
    ['recognitions', 'title'],
    ['milestones', 'title'],
    ['faqs', 'question'],
    ['rooms', 'name'],
    ['clients', 'name'],
    ['sdgs', 'name'],
    ['issuers', 'label'],
    ['units', 'name'],
    ['people', 'name'],
    ['locations', 'name'],
    ['districts', 'name'],
    ['businesses', 'name'],
  ]
  for (const [collection, field] of byTitle) {
    const result = await payload.delete({
      collection,
      where: { [field]: { like: PREFIX } },
      overrideAccess: true,
      context: ctx,
    })
    // A bulk delete reports failures instead of throwing; a silent failure would double the fixtures.
    if (result.errors.length > 0) {
      throw new Error(
        `Could not remove old ${collection} fixtures: ${JSON.stringify(result.errors[0])}`,
      )
    }
  }
  const db = (payload.db as unknown as { drizzle: Execute }).drizzle
  await db.execute(sql`DELETE FROM "media" WHERE "filename" LIKE 'seed-%'`)
}

async function media(payload: Payload, name: string): Promise<number> {
  const db = (payload.db as unknown as { drizzle: Execute }).drizzle
  const result = await db.execute(sql`
    INSERT INTO "media" ("alt", "rights", "credit", "filename", "mime_type", "filesize", "width", "height", "updated_at", "created_at")
    VALUES (${`${PREFIX}${name}`}, 'own', 'CEMS', ${`seed-${name}.png`}, 'image/png', 1000, 1200, 800, now(), now())
    RETURNING "id"`)
  return (result.rows[0] as { id: number }).id
}

const make = <T extends Parameters<Payload['create']>[0]['collection']>(
  payload: Payload,
  collection: T,
  data: Record<string, unknown>,
  extra: Record<string, unknown> = {},
) =>
  payload.create({
    collection,
    data: data as never,
    overrideAccess: true,
    context: ctx,
    ...extra,
  } as never)

async function main() {
  const payload = await getPayload({ config })
  await clear(payload)

  const logo = await media(payload, 'logo')
  const photo = await media(payload, 'photo')

  // Businesses: one per kind.
  const kinds = ['energy', 'mep', 'om', 'hospitality', 'poultry'] as const
  const businesses: Record<string, { id: number }> = {}
  for (const kind of kinds) {
    const longer = kind === 'mep' ? 2 : kind === 'om' ? 3 : 1
    businesses[kind] = (await make(payload, 'businesses', {
      kind,
      name: `${PREFIX}CEMS ${kind.toUpperCase()}`,
      shortName: kind,
      logoLight: logo,
      cardImage: photo,
      navSubtitle: 'Operation and maintenance of critical infrastructure',
      cardDescription: 'A short description of the business. '.repeat(longer),
      hero: {
        titleLine1: 'Power that',
        titleLine2: 'keeps going',
        lead: 'Lead paragraph. '.repeat(longer),
      },
      _status: 'published',
    })) as { id: number }
  }

  // Projects: one flagship, many, long titles, no year or client, and a draft.
  const flagship = (await make(payload, 'projects', {
    title: `${PREFIX}Flagship: ${NORMAL}`,
    businesses: [businesses.energy?.id],
    year: 2024,
    client: 'UNHCR',
    flagship: true,
    featuredOnHome: true,
    figure: { value: '5.2', suffix: ' MW', label: 'of solar' },
    _status: 'published',
  })) as { id: number }
  for (let i = 1; i <= 30; i += 1) {
    await make(payload, 'projects', {
      title: `${PREFIX}Project ${String(i).padStart(2, '0')}`,
      businesses: [businesses[kinds[i % 3] as string]?.id],
      year: i % 2 === 0 ? 2015 + (i % 10) : undefined,
      sector: 'healthcare',
      regions: ['kp'],
      _status: 'published',
    })
  }
  await make(payload, 'projects', {
    title: `${PREFIX}${TWICE}`,
    businesses: [businesses.mep?.id],
    _status: 'published',
  })
  await make(payload, 'projects', {
    title: `${PREFIX}${THRICE}`,
    businesses: [businesses.om?.id],
    _status: 'published',
  })
  await make(payload, 'projects', {
    title: `${PREFIX}No year and no client`,
    businesses: [businesses.mep?.id],
    _status: 'published',
  })
  await make(
    payload,
    'projects',
    {
      title: `${PREFIX}Draft that must stay private`,
      businesses: [businesses.mep?.id],
      _status: 'draft',
    },
    { draft: true },
  )

  await make(payload, 'case-studies', {
    title: `${PREFIX}One case study`,
    tabLabel: 'Case',
    business: businesses.energy?.id,
    relatedProject: flagship.id,
    intro: {
      root: {
        type: 'root',
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [{ type: 'text', version: 1, text: 'An introduction.' }],
          },
        ],
      },
    },
    _status: 'published',
  })

  // Documents: none published; one unredacted draft (metadata only).
  await make(
    payload,
    'documents',
    {
      title: `${PREFIX}Unredacted work order`,
      project: flagship.id,
      type: 'work-order',
      _status: 'draft',
    },
    { draft: true },
  )

  // People and units.
  const leader = (await make(payload, 'people', {
    name: `${PREFIX}Leader`,
    title: 'Head of Energy',
    isLeader: true,
    _status: 'published',
  })) as { id: number }
  for (let i = 1; i <= 12; i += 1)
    await make(payload, 'people', { name: `${PREFIX}Person ${i}`, _status: 'published' })
  for (const [index, name] of ['Energy', 'MEP', 'Finance'].entries()) {
    await make(payload, 'units', {
      name: `${PREFIX}${name}`,
      shortName: name.slice(0, 3),
      slug: `seed-${name.toLowerCase()}`,
      group: index < 2 ? 'biz' : 'corp',
      head: leader.id,
      staffCount: 5 * (index + 1),
    })
  }

  // Lookups.
  const unhcr = (await make(payload, 'issuers', {
    label: `${PREFIX}UNHCR`,
    key: 'seed-unhcr',
  })) as { id: number }
  await make(payload, 'issuers', { label: `${PREFIX}TransPeshawar`, key: 'seed-transpeshawar' })
  for (let i = 1; i <= 2; i += 1) {
    await make(payload, 'recognitions', {
      issuer: unhcr.id,
      title: `${PREFIX}Award ${i}`,
      period: '2024',
      sortDate: '2024-06-01T00:00:00.000Z',
      image: photo,
      _status: 'published',
    })
  }
  for (let i = 1; i <= 3; i += 1) {
    await make(payload, 'sdgs', {
      number: i + 5,
      name: `${PREFIX}Goal ${i + 5}`,
      colour: '#ea7622',
      showOnHome: true,
    })
  }
  await make(payload, 'clients', { name: `${PREFIX}Client with logo`, logo, showInBanner: true })
  await make(payload, 'clients', {
    name: `${PREFIX}Client name only`,
    wordmarkOnly: true,
    showInBanner: true,
  })
  await make(payload, 'clients', {
    name: `${PREFIX}Wide client`,
    logo,
    wide: true,
    showInBanner: true,
  })
  await make(payload, 'clients', { name: `${PREFIX}No permission yet`, logo, showInBanner: false })
  for (let i = 1; i <= 3; i += 1) {
    await make(payload, 'milestones', {
      year: String(2017 + i),
      sortYear: 2017 + i,
      title: `${PREFIX}Milestone ${i}`,
      text: 'What happened.',
      major: i === 1,
    })
  }
  const answer = (text: string) => ({
    root: {
      type: 'root',
      children: [{ type: 'paragraph', version: 1, children: [{ type: 'text', version: 1, text }] }],
    },
  })
  await make(payload, 'faqs', {
    question: `${PREFIX}Short question?`,
    answer: answer('Short answer.'),
    page: 'contact',
  })
  await make(payload, 'faqs', {
    question: `${PREFIX}A second question?`,
    answer: answer('Another answer.'),
    page: 'contact',
  })
  await make(payload, 'faqs', {
    question: `${PREFIX}${TWICE}?`,
    answer: answer(`${NORMAL}. `.repeat(12)),
    page: 'contact',
  })

  // Hotel: rooms with no photos and with photos; one review with consent; no farms.
  await make(payload, 'rooms', {
    name: `${PREFIX}Room without photos`,
    slug: 'seed-room-none',
    description: 'No photos yet.',
  })
  await make(payload, 'rooms', {
    name: `${PREFIX}Room with photos`,
    slug: 'seed-room-photos',
    description: 'Has photos.',
    photos: [{ photo }, { photo }, { photo }],
  })
  await make(payload, 'reviews', {
    quote: 'A lovely stay.',
    name: `${PREFIX}Guest`,
    consentGiven: true,
    _status: 'published',
  })

  // Stats (a global): one normal, one long, one waiting for confirmation.
  await payload.updateGlobal({
    slug: 'stats',
    data: {
      items: [
        {
          key: 'seed-headcount',
          label: `${PREFIX}People at CEMS`,
          value: 320,
          display: '320+',
          unit: 'people',
          source: 'Test fixture',
        },
        {
          key: 'seed-solar',
          label: `${PREFIX}Solar designed`,
          value: 5.2,
          display: '5.2 MW',
          unit: 'MW',
          source: 'Test fixture',
        },
        {
          key: 'seed-journeys',
          label: `${PREFIX}Journeys`,
          value: 300000000,
          display: '300M+',
          unit: 'journeys',
          source: 'Test fixture',
        },
        {
          key: 'seed-long',
          label: `${PREFIX}${TWICE}`,
          value: 1,
          display: '1',
          source: 'Test fixture',
        },
        {
          key: 'seed-unconfirmed',
          label: `${PREFIX}Waiting for CEMS`,
          value: 100,
          display: '100+',
          source: 'Test fixture',
          needsConfirmation: true,
        },
      ],
    },
    overrideAccess: true,
    context: ctx,
  })

  const counts = await Promise.all(
    (['businesses', 'projects', 'people', 'documents', 'farms'] as const).map(
      async (collection) => {
        const { totalDocs } = await payload.count({ collection, overrideAccess: true })
        return `${collection}: ${totalDocs}`
      },
    ),
  )
  console.log(`Seeded test fixtures. ${counts.join(', ')}`)
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
