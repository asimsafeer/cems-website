/* eslint-disable @typescript-eslint/no-explicit-any -- records are read generically by field name */
import config from '@payload-config'
import { createLocalReq, getPayload, initTransaction, killTransaction } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { Migration } from '../../scripts/lib/migrate/context'
import { splitFigure } from '../../scripts/lib/migrate/figures'
import {
  lexicalFromBlocks,
  lexicalFromParagraphs,
  lexicalPlainText,
} from '../../scripts/lib/migrate/richtext'
import { projectsFromPrototype, sortDateOf } from '../../scripts/lib/migrate/steps/content'
import { route, titleLines } from '../../scripts/lib/migrate/steps/pages'
import { STEPS } from '../../scripts/lib/migrate/steps'

/**
 * One example per collection of how a prototype row became named fields, read back from a rolled-back
 * rehearsal of the whole import.
 */
type Payload = Awaited<ReturnType<typeof getPayload>>
let payload: Payload
let req: Awaited<ReturnType<typeof createLocalReq>>

const get = async (collection: string, where: object) => {
  const found = await payload.find({
    collection: collection as never,
    where: where as never,
    depth: 0,
    limit: 1,
    draft: true,
    overrideAccess: true,
    req,
  })
  const doc = found.docs[0] as unknown as Record<string, any> | undefined
  if (!doc) throw new Error(`No ${collection} record for ${JSON.stringify(where)}`)
  return doc
}

describe('pure mapping helpers', () => {
  it('splits a figure written as one string', () => {
    expect(splitFigure('5.2 MW', 'of solar')).toEqual({
      value: '5.2',
      suffix: ' MW',
      label: 'of solar',
    })
    expect(splitFigure('300M+')).toEqual({ value: '300', suffix: 'M+' })
    expect(splitFigure('345,000+')).toEqual({ value: '345,000', suffix: '+' })
    expect(splitFigure('3 of 3')).toEqual({ value: '3', suffix: ' of 3' })
    expect(splitFigure('Riyadh')).toBeNull()
  })

  it('merges the three shared hydropower plants and renames the Oman region', () => {
    const projects = projectsFromPrototype()
    expect(projects).toHaveLength(72)
    const gabral = projects.filter((p) => p.title === 'Gabral Kalam Hydropower Plant')
    expect(gabral).toHaveLength(1)
    expect(gabral[0]?.businesses.sort()).toEqual(['energy', 'mep'])
    expect(projects.find((p) => p.title.startsWith('New Sultan Qaboos'))?.regions).toEqual(['oman'])
    expect(projects.filter((p) => p.flagship)).toHaveLength(13)
  })

  it('orders recognitions by the first year or the named month', () => {
    expect(sortDateOf('August 2024')).toBe('2024-08-01T00:00:00.000Z')
    expect(sortDateOf('2023–24')).toBe('2023-01-01T00:00:00.000Z')
    expect(sortDateOf('Project 2021–22')).toBe('2021-01-01T00:00:00.000Z')
  })

  it('turns text and the little HTML of the prototype into editor content', () => {
    const state = lexicalFromParagraphs([
      'Fish &amp; chips, <a href="/contact">talk to us</a>.',
      'Second',
    ])
    const text = lexicalPlainText(state)
    expect(text).toContain('Fish & chips')
    expect(text).toContain('talk to us')
    expect(text).not.toContain('&amp;')
    const link = (
      state.root.children[0] as { children: { type: string; fields?: { url: string } }[] }
    ).children.find((c) => c.type === 'link')
    expect(link?.fields?.url).toBe('/contact')
    const list = lexicalFromBlocks([{ p: 'Lead' }, { ul: ['One', 'Two'] }])
    expect(list.root.children).toHaveLength(2)
    expect((list.root.children[1] as { listType: string }).listType).toBe('bullet')
  })

  it('splits a heading into two lines and rewrites old page links', () => {
    expect(titleLines('Clean, reliable power <span>for the places that matter.</span>')).toEqual({
      titleLine1: 'Clean, reliable power',
      titleLine2: 'for the places that matter.',
    })
    expect(
      titleLines('Healthy broilers from <em>controlled, biosecure</em> sheds.').titleLine2,
    ).toBe('controlled, biosecure sheds.')
    expect(route('om.html')).toBe('/businesses/om')
  })
})

describe('one record of each kind after the import', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
    req = await createLocalReq({}, payload)
    await initTransaction(req)
    const m = new Migration(payload, { dryRun: true, draft: false, only: null }, req)
    for (const step of STEPS) await step.run(m)
  }, 240_000)

  afterAll(async () => {
    await killTransaction(req)
  })

  it('project: tuple row to named fields', async () => {
    const d = await get('projects', { slug: { equals: 'ministry-of-health-hospital-al-kharj' } })
    expect(d).toMatchObject({
      title: 'Ministry of Health Hospital, Al Kharj',
      place: 'Al Kharj, Saudi Arabia',
      regions: ['sa'],
      sector: 'healthcare',
      flagship: true,
    })
    expect(d.figure).toMatchObject({ value: '300', label: 'beds' })
    expect(d.year ?? null).toBeNull()
  })

  it('document: metadata only, tied to a project by record', async () => {
    const d = await get('documents', { title: { contains: 'Dir Shopping Mall' } })
    expect(d).toMatchObject({
      type: 'work-order',
      issuer: 'AFKAR Associates',
      pageCount: 2,
      redactionChecked: false,
      _status: 'draft',
    })
    expect(d.issuedMonth).toMatch(/^2018-01-01/)
    expect(d.filename ?? null).toBeNull()
    const project = await get('projects', { id: { equals: d.project } })
    expect(project.title).toBe('Dir Shopping Mall')
  })

  it('case study, recognition, FAQ', async () => {
    const c = await get('case-studies', { tabLabel: { equals: 'King Khalid Airport' } })
    expect(c.facts).toMatchObject([
      { label: 'Partner', value: 'TYPSA' },
      { label: 'Where' },
      { label: 'Sector' },
    ])
    expect(c.figures[1]).toMatchObject({ value: '10,000', suffix: '+ TR' })
    const r = await get('recognitions', { title: { contains: 'Certificate of appreciation' } })
    expect(r.sortDate).toMatch(/^2024-08-01/)
    const f = await get('faqs', { question: { equals: 'Where does CEMS work?' } })
    expect(lexicalPlainText(f.answer)).toContain('Peshawar')
  })

  it('room, facility, experience, place, distance, package, review', async () => {
    const room = await get('rooms', { slug: { equals: 'double' } })
    expect(room).toMatchObject({ name: 'Double Family Hut', suitableFor: ['family'] })
    expect(room.photos).toHaveLength(5)
    expect(room.highlights).toHaveLength(4)
    expect(await get('facilities', { name: { equals: 'Room service' } })).toMatchObject({
      icon: 'bell',
      caption: 'Day and night',
    })
    const dining = await get('experiences', { name: { equals: 'Dining' } })
    expect(dining.images).toHaveLength(3)
    expect(dining.points).toHaveLength(3)
    expect(await get('kalam-places', { name: { equals: 'Mastuj Lake' } })).toMatchObject({
      description: expect.any(String),
    })
    expect(await get('kalam-distances', { place: { equals: 'Matiltan' } })).toMatchObject({
      km: 13.4,
      minutes: 34,
    })
    expect(await get('packages', { name: { equals: 'Corporate retreats' } })).toMatchObject({
      icon: 'brief',
      enquire: true,
    })
    expect(await get('reviews', { name: { equals: 'Colonel Mansoor' } })).toMatchObject({
      consentGiven: false,
      _status: 'draft',
    })
  })

  it('farm, zone, environment item, flock step', async () => {
    const farm = await get('farms', { name: { equals: 'Naguman farm' } })
    expect(farm).toMatchObject({
      sheds: 4,
      birdsPerFlock: 102000,
      flocksPerYear: 6,
      solarKw: 121,
      since: 2021,
      shedSizeFt: '400 x 50 ft',
    })
    expect(await get('biosecurity-zones', { name: { equals: 'Farm gate' } })).toMatchObject({
      heading: 'Controlled entry to the farm',
    })
    expect(await get('environment-items', { title: { equals: 'Fresh air' } })).toMatchObject({
      icon: 'air',
    })
    expect(await get('cycle-steps', { title: { equals: 'Prepare' } })).toMatchObject({
      timing: 'Before arrival',
    })
  })

  it('business: services, map site, O&M route and Energy logo choice', async () => {
    const energy = await get('businesses', { kind: { equals: 'energy' } })
    expect(energy.services[0]).toMatchObject({
      key: 'solar',
      icon: 'solar',
      figure: { value: '5.2', suffix: ' MW' },
    })
    expect(energy.flagshipCards).toHaveLength(4)
    expect(energy.map.sites).toHaveLength(28)
    const logos = await payload.find({
      collection: 'media',
      where: { id: { in: [energy.logoLight, energy.logoDark] } },
      depth: 0,
      overrideAccess: true,
      req,
      limit: 2,
    })
    expect(logos.docs.find((l) => l.id === energy.logoLight)?.filename).toBe('cems-energy-dark.png')
    expect(logos.docs.find((l) => l.id === energy.logoDark)?.filename).toBe('cems-energy.png')
    const om = await get('businesses', { kind: { equals: 'om' } })
    expect(om.om.stations).toHaveLength(33)
    expect(
      om.om.stations
        .filter((s: { depot?: string }) => s.depot)
        .map((s: { depot: string }) => s.depot),
    ).toEqual(['Hayatabad depot', 'Dabgari depot', 'Chamkani depot'])
    expect(om.om.gantt[0].start).toMatch(/^2020-1[01]/)
  })

  it('page globals and figures', async () => {
    const stats = await payload.findGlobal({
      slug: 'stats',
      depth: 0,
      draft: false,
      overrideAccess: true,
      req,
    })
    expect(stats.items?.find((i) => i.key === 'brt-journeys')).toMatchObject({
      display: '300M+',
      needsConfirmation: false,
    })
    expect(
      stats.items
        ?.filter((i) => i.needsConfirmation)
        .map((i) => i.key)
        .sort(),
    ).toEqual(['brt-backup-mw', 'brt-co2', 'brt-generators', 'headcount', 'mep-projects'])
    const home = await payload.findGlobal({
      slug: 'home',
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
    })
    expect(home.slides).toHaveLength(3)
    expect(home.hero?.primaryButton).toMatchObject({
      label: 'Explore our businesses',
      href: '#businesses',
    })
    const about = await payload.findGlobal({
      slug: 'about',
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
    })
    expect(about.values).toHaveLength(6)
    expect(about.values?.filter((v) => v.showOnHome)).toHaveLength(4)
    expect(about.sdgContributions).toHaveLength(10)
  })
})
