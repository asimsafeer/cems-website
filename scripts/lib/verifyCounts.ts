/* eslint-disable @typescript-eslint/no-explicit-any -- business documents are read generically by path */
/**
 * The expected counts of phase 3, task 10, each worked out from the prototype data (scripts/out)
 * rather than typed twice, compared with what is in Payload.
 */
import type { Payload, PayloadRequest } from 'payload'

import { projectsFromPrototype } from './migrate/steps/content'
import { raw } from './migrate/data'
import { pageSections } from './migrate/steps/businesses'

export type CountCheck = { label: string; expected: number; actual: number; note?: string }

const len = (value: unknown): number =>
  Array.isArray(value)
    ? value.length
    : value && typeof value === 'object'
      ? Object.keys(value).length
      : 0

export async function countChecks(payload: Payload, req?: PayloadRequest): Promise<CountCheck[]> {
  const count = async (collection: string, where: object = {}) =>
    (
      await payload.count({
        collection: collection as never,
        where: where as never,
        overrideAccess: true,
        req,
      })
    ).totalDocs
  const business = async (kind: string) =>
    (
      await payload.find({
        collection: 'businesses',
        where: { kind: { equals: kind } },
        depth: 0,
        limit: 1,
        draft: true,
        overrideAccess: true,
        req,
      })
    ).docs[0] as unknown as Record<string, any> | undefined
  const rows = (path: string, doc: Record<string, any> | undefined): number =>
    path
      .split('.')
      .reduce<unknown>(
        (value, key) => (value as Record<string, unknown> | undefined)?.[key],
        doc,
      ) instanceof Array
      ? (
          path
            .split('.')
            .reduce<unknown>(
              (value, key) => (value as Record<string, unknown> | undefined)?.[key],
              doc,
            ) as unknown[]
        ).length
      : 0

  const projects = projectsFromPrototype()
  const prototypeRows = len(raw('projects', 'P')) + len(raw('projects', 'MEP'))
  const [energy, mep, om, hospitality, poultry] = await Promise.all(
    ['energy', 'mep', 'om', 'hospitality', 'poultry'].map(business),
  )
  const rooms = await payload.find({
    collection: 'rooms',
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  const D = {
    energy: raw<Record<string, unknown[]>>('energy', 'D'),
    mep: raw<Record<string, unknown[]>>('mep', 'D'),
    om: raw<Record<string, unknown[]>>('om', 'D'),
  }
  const omWhere = raw<{ where: { stations: string[] } }>('om', 'D').where

  const checks: CountCheck[] = [
    {
      label: 'Projects (22 direct + 53 MEP, minus merged duplicates)',
      expected: projects.length,
      actual: await count('projects'),
    },
    {
      label: 'Duplicate project rows merged (D10)',
      expected: prototypeRows - projects.length,
      actual: prototypeRows - (await count('projects')),
    },
    {
      label: 'Flagship projects',
      expected: projects.filter((p) => p.flagship).length,
      actual: await count('projects', { flagship: { equals: true } }),
    },
    {
      label: 'Documents (metadata only)',
      expected: len(raw('projects', 'DOCS')),
      actual: await count('documents'),
    },
    {
      label: 'Case studies',
      expected: len(raw('projects', 'CASES')),
      actual: await count('case-studies'),
    },
    {
      label: 'Recognitions',
      expected: len(raw('index', 'REC')),
      actual: await count('recognitions'),
    },
    {
      label: 'Recognition issuers',
      expected: 2,
      actual: await count('issuers'),
      note: 'The phase file says 3; its "All" filter chip is not an issuer',
    },
    {
      label: 'Client logos',
      expected: len(raw('index', 'LOGOS')),
      actual: await count('clients', { wordmarkOnly: { equals: false } }),
    },
    {
      label: 'Wordmark-only clients',
      expected: len(raw('index', 'WORDMARKS')),
      actual: await count('clients', { wordmarkOnly: { equals: true } }),
    },
    {
      label: 'Sustainable Development Goals',
      expected: len(raw('index', 'SDGS')),
      actual: await count('sdgs'),
    },
    {
      label: 'Goals shown on Home',
      expected: len(raw('index', 'SDGS')),
      actual: await count('sdgs', { showOnHome: { equals: true } }),
    },
    {
      label: 'Goals with an About contribution',
      expected: len(raw('about', 'SDG')),
      actual: (
        (
          await payload.findGlobal({
            slug: 'about',
            depth: 0,
            draft: true,
            overrideAccess: true,
            req,
          })
        ).sdgContributions ?? []
      ).length,
    },
    { label: 'Districts', expected: 144, actual: await count('districts') },
    {
      label: 'Outreach places (About map)',
      expected: len(raw('about', 'LOC')),
      actual: await count('locations', { outreach: { equals: true } }),
    },
    { label: 'Energy map sites', expected: len(D.energy.sites), actual: rows('map.sites', energy) },
    { label: 'MEP map sites', expected: len(D.mep.sites), actual: rows('map.sites', mep) },
    { label: 'O&M stations', expected: omWhere.stations.length, actual: rows('om.stations', om) },
    {
      label: 'Company milestones (About)',
      expected: len(raw('about', 'MS')),
      actual: await count('milestones', { showOnAbout: { equals: true } }),
    },
    {
      label: 'Energy journey items',
      expected: len(D.energy.journey),
      actual: rows('journey', energy),
    },
    { label: 'MEP journey items', expected: len(D.mep.journey), actual: rows('journey', mep) },
    { label: 'O&M journey items', expected: len(D.om.journey), actual: rows('journey', om) },
    { label: 'Units', expected: len(raw('team', 'UNITS')), actual: await count('units') },
    {
      label: 'People',
      expected: 20,
      actual: await count('people'),
      note: 'About 25 in the phase file; the prototype names 20 distinct people',
    },
    { label: 'Rooms', expected: len(raw('hospitality', 'ROOMS')), actual: await count('rooms') },
    {
      label: 'Room photos (all of them)',
      expected: raw<{ pics: string[] }[]>('hospitality', 'ROOMS').reduce(
        (n, r) => n + r.pics.length,
        0,
      ),
      actual: rooms.docs.reduce((n, r) => n + (r.photos ?? []).length, 0),
    },
    {
      label: 'Facilities',
      expected: len(raw('hospitality', 'FAC')),
      actual: await count('facilities'),
    },
    {
      label: 'Differentiators',
      expected: len(raw('hospitality', 'DIFF')),
      actual: await count('differentiators'),
    },
    {
      label: 'Experiences',
      expected: len(raw('hospitality', 'EXP')),
      actual: await count('experiences'),
    },
    {
      label: 'Kalam places',
      expected: len(raw('hospitality', 'KAL')),
      actual: await count('kalam-places'),
    },
    {
      label: 'Kalam distances',
      expected: len(raw('hospitality', 'DIST')),
      actual: await count('kalam-distances'),
    },
    {
      label: 'Packages',
      expected: len(raw('hospitality', 'PKG')),
      actual: await count('packages'),
    },
    { label: 'Reviews', expected: len(raw('hospitality', 'REV')), actual: await count('reviews') },
    { label: 'Farms', expected: len(raw('poultry', 'FARMS')), actual: await count('farms') },
    {
      label: 'Biosecurity zones',
      expected: len(raw('poultry', 'ZONES')),
      actual: await count('biosecurity-zones'),
    },
    {
      label: 'Environment items',
      expected: len(raw('poultry', 'ENV')),
      actual: await count('environment-items'),
    },
    {
      label: 'Flock cycle steps',
      expected: len(raw('poultry', 'CYC')),
      actual: await count('cycle-steps'),
    },
    { label: 'FAQs', expected: 6, actual: await count('faqs') },
    { label: 'Businesses', expected: 5, actual: await count('businesses') },
    { label: 'Redirects (old pages)', expected: 10, actual: await count('redirects') },
  ]

  // Every business has all the sections its kind uses.
  const sections: [string, Record<string, any> | undefined, [string, number][]][] = [
    [
      'Energy',
      energy,
      [
        ['services', len(D.energy.services)],
        ['steps', len(D.energy.steps)],
        ['flagshipCards', len(D.energy.flagships)],
        ['ownSites', len(D.energy.own)],
        ['sdgs', len(D.energy.sdg)],
        ['team', len(D.energy.team)],
        ['overview.serve', len(D.energy.serve)],
        ['hero.figs', 4],
      ],
    ],
    [
      'MEP',
      mep,
      [
        ['services', len(D.mep.services)],
        ['steps', len(D.mep.steps)],
        ['flagshipCards', len(D.mep.flagships)],
        ['gallery', len(D.mep.gallery)],
        ['sdgs', len(D.mep.sdg)],
        ['team', len(D.mep.team)],
        ['hero.figs', 4],
      ],
    ],
    [
      'O&M',
      om,
      [
        ['services', len(D.om.services)],
        ['steps', len(D.om.steps)],
        ['gallery', len(D.om.gallery)],
        ['sdgs', len(D.om.sdg)],
        ['team', len(D.om.team)],
        ['om.contracts', len(D.om.contracts)],
        ['om.story', 2],
        ['om.gantt', 3],
        ['om.stations', omWhere.stations.length],
        ['hero.figs', 4],
      ],
    ],
    [
      'Hospitality',
      hospitality,
      [
        ['sections', pageSections('hospitality').length],
        ['hotel.included', 3],
        ['hero.photos', 1],
      ],
    ],
    [
      'Poultry',
      poultry,
      [
        ['sections', pageSections('poultry').length],
        ['farm.pillars', 3],
        ['farm.betweenFlocks', 4],
        ['hero.photos', 3],
      ],
    ],
  ]
  for (const [name, doc, wanted] of sections) {
    for (const [path, expected] of wanted)
      checks.push({ label: `${name}: ${path}`, expected, actual: rows(path, doc) })
  }
  return checks
}
