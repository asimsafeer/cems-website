import { describe, expect, it } from 'vitest'

import { DISTRICT_NAMES } from '../../scripts/data/district-names'
import { PERSON_ALIASES } from '../../scripts/data/people'
import { kindOf } from '../../scripts/lib/migrate/data'
import { assertMayMigrate, migrationBlockers } from '../../scripts/lib/migrate/guard'
import { normaliseDeep, normaliseText, type Change } from '../../scripts/lib/migrate/normalise'
import { sameData } from '../../scripts/lib/migrate/context'
import {
  parseGoal,
  parseGoalContribution,
  parseJourneyItem,
  parseLocation,
  parseLogo,
  parseMilestone,
  parseUnit,
  sortYearOf,
} from '../../scripts/lib/migrate/tuples'
import { findViolations } from '@/lib/contentRules'

describe('tuple parsers (one example each, from the prototype)', () => {
  it('LOC: name, province, districts, highlights', () => {
    expect(
      parseLocation(['Kalam', 'kp', ['swat'], ['Florid Hotel Kalam, fully solar powered']]),
    ).toEqual({
      name: 'Kalam',
      province: 'kp',
      districts: ['swat'],
      highlights: ['Florid Hotel Kalam, fully solar powered'],
    })
    expect(() => parseLocation(['Kalam', 'kp', 'swat', []])).toThrow()
  })

  it('MS: year, title, text, business label, major', () => {
    expect(parseMilestone(['2020', 'First Peshawar BRT contract', 'Text.', 'O&M', 0])).toEqual({
      year: '2020',
      title: 'First Peshawar BRT contract',
      text: 'Text.',
      business: 'om',
      major: false,
    })
    expect(parseMilestone(['2017', 'CEMS is founded', 'x', '', 1]).business).toBeNull()
    expect(() => parseMilestone(['2017', 'x', 'y', 'Nonsense', 0])).toThrow(/Unknown business/)
  })

  it('journey item: year, title, text, tag, major', () => {
    expect(
      parseJourneyItem([
        '2019',
        'Energy management for industry',
        'ISO 50001 at nine factories',
        'ISO 50001',
        1,
      ]),
    ).toMatchObject({
      tag: 'ISO 50001',
      major: true,
    })
  })

  it('LOGOS and SDGS rows', () => {
    expect(parseLogo(['unhcr', 'UNHCR'])).toEqual({ id: 'unhcr', name: 'UNHCR' })
    expect(parseGoal([7, 'Affordable and clean energy'])).toEqual({
      number: 7,
      name: 'Affordable and clean energy',
    })
    expect(parseGoalContribution([8, 'Decent work', '#A21942', 'Text', 'om'])).toMatchObject({
      number: 8,
      business: 'om',
    })
    expect(() => parseGoalContribution([8, 'x', 'red', 'y', 'om'])).toThrow()
  })

  it('UNITS entry: renames fields and reads the staff pair', () => {
    const unit = parseUnit({
      id: 'om',
      d: 'Keeps the BRT running.',
      g: 'biz',
      n: 'CEMS O&M',
      c: '#C4561A',
      logo: 'assets/cems-om.png',
      head: 'Engr Tanzeel Khattak',
      role: 'Head of CEMS O&M',
      team: [['Engr Saad Ashad', 'O&M Engineer']],
      staff: [250, 'people on the Peshawar BRT operations team'],
    })
    expect(unit).toMatchObject({
      slug: 'om',
      shortName: 'O&M',
      group: 'biz',
      business: 'om',
      staffCount: 250,
      members: [{ name: 'Engr Saad Ashad', title: 'O&M Engineer' }],
    })
    expect(
      parseUnit({
        id: 'bd',
        d: 'x',
        g: 'corp',
        n: 'Business Development & Marketing',
        short: 'BD & Marketing',
        c: '#F08A4B',
        icon: 'bd',
        head: 'H',
        role: 'R',
        team: [],
      }),
    ).toMatchObject({ shortName: 'BD & Marketing', business: null, staffCount: null })
  })

  it('years sort by their first four digits', () => {
    expect(sortYearOf('2023–24')).toBe(2023)
    expect(sortYearOf('Project 2021–22')).toBe(2021)
    expect(() => sortYearOf('recent')).toThrow()
  })

  it('business labels', () => {
    expect(kindOf('CEMS O&M')).toBe('om')
    expect(kindOf('ho')).toBe('hospitality')
    expect(kindOf('')).toBeNull()
  })
})

describe('wording rules', () => {
  it('apply the approved spellings and log each change', () => {
    const changes: Change[] = []
    const out = normaliseDeep(
      {
        title: 'Mataltan Hydro Power Plant',
        place: 'Mastij Lake, Qilla Saifullah',
        slug: 'mataltan-hydro',
        photo: 'assets/mataltan-hydro.jpg',
        rows: [{ text: 'Daral Khwar Hydropower Plant, 37 MW, Bahrain' }],
      },
      'projects/x',
      changes,
    )
    expect(out).toEqual({
      title: 'Matiltan Hydropower Plant',
      place: 'Mastuj Lake, Killa Saifullah',
      slug: 'mataltan-hydro',
      photo: 'assets/mataltan-hydro.jpg',
      rows: [{ text: 'Daral Khwar Hydropower Plant, 37 MW, Bahrain, Swat' }],
    })
    expect(changes.map((c) => c.rule).sort()).toEqual([
      'bahrain-swat',
      'hydropower-one-word',
      'killa',
      'mastuj',
      'matiltan',
    ])
    expect(changes.find((c) => c.rule === 'killa')?.path).toBe('projects/x.place')
  })

  it('turn the rejected "million" wording into the approved short form', () => {
    const cases: [string, string][] = [
      [
        '300 million+ journeys through 2024 and 300,000 to 345,000+ commuters',
        '300M+ journeys through the end of 2024 and 300,000 to 345,000+ commuters',
      ],
      [
        'The BRT passes 300 million journeys. 86.5 million of them came in 2024.',
        'The BRT passes 300M+ journeys. 86.5M of them came in 2024.',
      ],
      [
        'Uninterrupted BRT operations for 300,000+ commuters a day.',
        'Uninterrupted BRT operations for 300,000 to 345,000+ commuters a day.',
      ],
    ]
    for (const [before, after] of cases) {
      const { value } = normaliseText(before)
      expect(value).toBe(after)
      expect(findViolations(value)).toEqual([])
    }
  })

  it('leave already-clean text alone', () => {
    expect(normaliseText('Matiltan Hydropower Plant, Mastuj Lake').rules).toEqual([])
  })
})

describe('decision tables', () => {
  it('rename only districts that exist in the map and never change ids', async () => {
    const districts = (await import('../../scripts/out/districts.json')).default as { id: string }[]
    const ids = new Set(districts.map((d) => d.id))
    expect(Object.keys(DISTRICT_NAMES).filter((id) => !ids.has(id))).toEqual([])
  })

  it('merge Sohail into Engr M Sohail', () => {
    expect(PERSON_ALIASES.Sohail?.name).toBe('Engr M Sohail')
  })
})

describe('comparison used to skip unchanged records', () => {
  it('ignores database ids on array rows and populated relationships', () => {
    const stored = {
      title: 'A',
      highlights: [{ id: 'abc', text: 'x' }],
      districts: [{ id: 3, name: 'Swat', createdAt: 'x', updatedAt: 'y' }],
      updatedAt: 'now',
    }
    expect(sameData(stored, { title: 'A', highlights: [{ text: 'x' }], districts: [3] })).toBe(true)
    expect(sameData(stored, { title: 'B' })).toBe(false)
    expect(sameData(stored, { highlights: [{ text: 'y' }] })).toBe(false)
    expect(sameData({ note: null }, { note: undefined })).toBe(true)
  })
})

describe('import guard', () => {
  const local = 'postgresql://cems:cems@127.0.0.1:5433/cems_dev'
  const preview = 'postgresql://u:p@ep-preview-1-pooler.us-east-1.aws.neon.tech/db'
  const production = 'postgresql://u:p@ep-prod-9-pooler.us-east-1.aws.neon.tech/db'

  it('allows local for the local target and Neon preview for the preview target', () => {
    expect(
      migrationBlockers({ DATABASE_URI: local, R2_BUCKET: 'cems-media-preview' }, 'local'),
    ).toEqual([])
    expect(
      migrationBlockers({ DATABASE_URI: preview, R2_BUCKET: 'cems-media-preview' }, 'preview'),
    ).toEqual([])
  })

  it('refuses a target that does not match the database', () => {
    expect(migrationBlockers({ DATABASE_URI: preview }, 'local').join()).toMatch(/Neon database/)
    expect(migrationBlockers({ DATABASE_URI: local }, 'preview').join()).toMatch(
      /needs a Neon database/,
    )
  })

  it('refuses production, on Vercel, and when a storage prefix would change the schema', () => {
    const env = {
      DATABASE_URI: production,
      productionHosts: ['ep-prod-9-pooler.us-east-1.aws.neon.tech'],
    }
    expect(migrationBlockers(env, 'preview').join()).toMatch(/production database/)
    expect(migrationBlockers({ DATABASE_URI: local, VERCEL: '1' }, 'local')).toContain(
      'running on Vercel',
    )
    expect(migrationBlockers({ DATABASE_URI: local, R2_PREFIX: 'x' }, 'local').join()).toMatch(
      /R2_PREFIX/,
    )
    expect(
      migrationBlockers({ DATABASE_URI: preview, R2_BUCKET: 'cems-media-prod' }, 'preview').join(),
    ).toMatch(/production/)
    expect(() =>
      assertMayMigrate({ DATABASE_URI: local, NODE_ENV: 'production' }, 'local'),
    ).toThrow(/Refusing/)
  })

  describe('the production target', () => {
    const facts = {
      productionHosts: ['ep-prod-9-pooler.us-east-1.aws.neon.tech'],
      productionBuckets: ['cems-media-prod'],
    }
    const ok = { DATABASE_URI: production, R2_BUCKET: 'cems-media-prod', ...facts }

    it('is allowed only with the production database, the production bucket and the confirm flag', () => {
      expect(migrationBlockers({ ...ok, confirmProduction: true }, 'production')).toEqual([])
      expect(migrationBlockers(ok, 'production').join()).toMatch(/--confirm-production/)
    })
    it('matches the pooled and the direct host name of the same endpoint', () => {
      const direct = 'postgresql://u:p@ep-prod-9.us-east-1.aws.neon.tech/db'
      expect(
        migrationBlockers({ ...ok, DATABASE_URI: direct, confirmProduction: true }, 'production'),
      ).toEqual([])
    })
    it('refuses a preview database or a preview bucket, even when confirmed', () => {
      const confirmed = { ...ok, confirmProduction: true }
      expect(
        migrationBlockers({ ...confirmed, DATABASE_URI: preview }, 'production').join(),
      ).toMatch(/not the production database/)
      expect(
        migrationBlockers({ ...confirmed, R2_BUCKET: 'cems-media-preview' }, 'production').join(),
      ).toMatch(/not the production bucket/)
      expect(migrationBlockers({ ...confirmed, DATABASE_URI: local }, 'production').join()).toMatch(
        /needs a Neon database/,
      )
    })
    it('still refuses Vercel, NODE_ENV production and a storage prefix', () => {
      const confirmed = { ...ok, confirmProduction: true }
      expect(migrationBlockers({ ...confirmed, VERCEL: '1' }, 'production')).toContain(
        'running on Vercel',
      )
      expect(migrationBlockers({ ...confirmed, R2_PREFIX: 'x' }, 'production').join()).toMatch(
        /R2_PREFIX/,
      )
      expect(
        migrationBlockers({ ...confirmed, NODE_ENV: 'production' }, 'production').length,
      ).toBeGreaterThan(0)
    })
    it('the other targets still refuse production', () => {
      expect(migrationBlockers({ ...ok, confirmProduction: true }, 'preview').join()).toMatch(
        /production/,
      )
      expect(migrationBlockers({ ...ok, confirmProduction: true }, 'local').join()).toMatch(
        /production/,
      )
    })
  })
})
