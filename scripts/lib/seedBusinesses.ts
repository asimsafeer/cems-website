/* eslint-disable @typescript-eslint/no-explicit-any -- seed data is written as plain objects and checked by Payload on save */
/**
 * Test content for the Energy, MEP and O&M pages: every section has something to show, with a few
 * awkward values on purpose (comma figures, a place abroad, a long name, 33 stations, a timeline
 * row that ends after today). Called from seed-pages.ts. Throwaway databases only.
 */
import type { Payload } from 'payload'

import { solarDefaults } from '../../src/lib/solarDefaults'

type Upsert = (
  payload: Payload,
  collection: any,
  where: Record<string, unknown>,
  data: Record<string, unknown>,
) => Promise<{ id: number }>

type Deps = {
  m: Record<string, number>
  biz: Record<string, number>
  goals: Record<number, number>
  districts: Record<string, number>
  upsert: Upsert
  ctx: { disableRevalidate: boolean }
}

const P = 'Pages: '
const section = (eyebrow: string, heading: string, lead = '', navLabel = '') => ({
  eyebrow,
  heading,
  lead,
  ...(navLabel ? { navLabel } : {}),
})
const list = (items: string[]) => items.map((text) => ({ text }))

export async function seedBusinessPages(payload: Payload, d: Deps): Promise<void> {
  const { m, biz, goals, districts, upsert, ctx } = d

  // The estimator reads these. Saved explicitly so the test does not depend on defaults.
  await payload.updateGlobal({
    slug: 'solar-estimator',
    data: {
      yieldKwhPerKwYear: solarDefaults.yieldKwhPerKwYear,
      panelKw: solarDefaults.panelKw,
      areaM2PerKw: solarDefaults.areaM2PerKw,
      co2TonnesPerKwYear: solarDefaults.co2TonnesPerKwYear,
      treeTonnesPerYear: solarDefaults.treeTonnesPerYear,
      presets: solarDefaults.presets.map((p) => ({ ...p })),
      covers: solarDefaults.covers.map((c) => ({ ...c })),
      sliderMin: solarDefaults.slider.min,
      sliderMax: solarDefaults.slider.max,
      sliderStep: solarDefaults.slider.step,
      inputMin: solarDefaults.input.min,
      inputMax: solarDefaults.input.max,
      noteText: solarDefaults.noteText,
    } as never,
    overrideAccess: true,
    context: ctx,
  })

  // Figures the O&M page binds to (merged by key).
  const stats = await payload.findGlobal({ slug: 'stats', depth: 0, overrideAccess: true })
  const items = new Map((stats.items ?? []).map((item) => [item.key, item]))
  for (const [key, label, value, display] of [
    ['brt-journeys', 'passenger journeys through the end of 2024', 300, '300M+'],
    ['brt-journeys-2024', 'passenger journeys in 2024', 86.5, '86.5M'],
    ['brt-commuters', 'commuters a day', 345000, '345,000+'],
    ['brt-staff', 'CEMS staff working on the BRT', 250, '250'],
    ['solar-mw', 'of solar power', 5.2, '5.2 MW'],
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

  // People.
  const person = async (name: string, title: string, bio: string, order: number) =>
    (
      await upsert(
        payload,
        'people',
        { name: { equals: `${P}${name}` } },
        {
          name: `${P}${name}`,
          title,
          bio,
          isLeader: false,
          consentToPublish: false,
          order,
          _status: 'published',
        },
      )
    ).id
  const people: Record<string, number[]> = {}
  for (const kind of ['energy', 'mep', 'om']) {
    people[kind] = [
      await person(`${kind} head`, `Head of CEMS ${kind}`, 'Leads the business.', 10),
      await person(`${kind} engineer`, 'Engineer', 'Designs and supervises.', 20),
      await person(`${kind} manager`, 'Site manager', 'Runs the work on site.', 30),
    ]
  }

  // Map places: the six outreach places, plus two outside Pakistan (no district).
  const place = async (name: string, data: Record<string, unknown>) =>
    (await upsert(payload, 'locations', { name: { equals: name } }, { name, ...data })).id
  const here: Record<string, number> = {}
  for (const code of Object.keys(districts)) {
    const found = await payload.find({
      collection: 'locations',
      where: { name: { equals: `${P}${code}` } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    here[code] = found.docs[0]?.id as number
  }
  const abroad = {
    saudi: await place(`${P}Saudi Arabia`, {
      abroad: true,
      country: 'Saudi Arabia',
      outreach: false,
      order: 900,
    }),
    oman: await place(`${P}Oman`, { abroad: true, country: 'Oman', outreach: false, order: 910 }),
  }

  const milestone = async (
    business: number,
    i: number,
    year: number,
    month: number,
    extra: Record<string, unknown> = {},
  ) =>
    (
      await upsert(
        payload,
        'milestones',
        { title: { equals: `${P}${business}-${i}` } },
        {
          year: String(year),
          sortYear: year,
          sortMonth: month,
          title: `${P}${business}-${i}`,
          text: 'What happened at this stop.',
          business,
          major: i === 0,
          showOnAbout: false,
          ...extra,
        },
      )
    ).id

  const sdgRows = [
    { sdg: goals[7], text: 'Clean energy for facilities.' },
    { sdg: goals[11], text: 'Safer, more reliable cities.' },
    { sdg: goals[13], text: 'Avoided emissions every year.' },
  ]

  const photo = (id: number) => ({ photo: id })
  const common = (kind: string, name: string, serveIcons: string[], serviceIcons: string[]) => ({
    overview: {
      intro: `${name} plans, builds and looks after its work.`,
      body: [{ text: 'A second paragraph about the business.' }, { text: 'A third paragraph.' }],
      partners: [{ name: 'A partner' }, { name: 'Another partner' }],
      serve: serveIcons.slice(0, 4).map((icon, i) => ({
        icon,
        title: `Client group ${i + 1}`,
        text: 'What we do for them.',
      })),
    },
    services: serviceIcons.map((icon, i) => ({
      icon,
      // Energy's service keys are its map work types, so "Show on the map" has something to filter by.
      key: kind === 'energy' ? icon : `svc-${kind}-${i + 1}`,
      name: `Service ${i + 1}`,
      short: `Short line ${i + 1}`,
      description: `What service ${i + 1} covers, in a sentence or two.`,
      figure: { value: String((i + 1) * 12), suffix: '+', label: 'projects delivered' },
      delivers: list(['First deliverable', 'Second deliverable', 'Third deliverable']),
      examples: list(['First example', 'Second example']),
    })),
    steps: ['Assess', 'Design', 'Procure', 'Build', 'Operate'].map((title) => ({
      title,
      text: `What happens at the ${title.toLowerCase()} stage.`,
      bullets: list(['A key point', 'Another key point', 'A third key point']),
      example: 'An example from a real project.',
    })),
    impact: [
      { stat: 'solar-mw' },
      { value: '1,200', suffix: '+', label: 'people reached' },
      { value: '16', label: 'facilities' },
      { value: '5.2', suffix: ' MW', label: 'installed' },
    ],
    sdgs: sdgRows,
    head: people[kind]?.[0],
    team: people[kind]?.slice(1),
    cta: {
      heading: `Talk to ${name}`,
      text: 'Tell us about your project.',
      button: { label: 'Contact us', href: '/contact' },
    },
  })

  const mapSites = (types: string[]) => [
    ...Object.keys(districts).map((code, i) => ({
      location: here[code],
      label: code.charAt(0).toUpperCase() + code.slice(1),
      items: [
        { type: types[i % types.length], text: `Work done in ${code}` },
        ...(i % 2 === 0 ? [{ type: types[(i + 1) % types.length], text: 'More work' }] : []),
      ],
    })),
  ]

  // ---- Energy ---------------------------------------------------------------------------------
  const energyTypes = [
    { key: 'solar', label: 'Solar design', colour: '#ea7622' },
    { key: 'assess', label: 'Assessments', colour: '#2e6fd1' },
  ]
  const energyProject = await payload.find({
    collection: 'projects',
    where: { slug: { equals: 'pages-solar' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  await payload.update({
    collection: 'businesses',
    id: biz.energy as number,
    overrideAccess: true,
    context: ctx,
    data: {
      ...common(
        'energy',
        'CEMS Energy',
        ['un', 'gov', 'ind', 'com'],
        ['solar', 'assess', 'iso', 'hydro', 'build'],
      ),
      navSubtitle: 'Solar, energy efficiency and hydropower',
      hero: {
        titleLine1: 'Clean, reliable power',
        titleLine2: 'for the places that matter.',
        lead: 'We plan, design and install solar and energy systems.',
        primaryButton: { label: 'Size a solar system', href: '#estimate' },
        secondaryButton: { label: 'See our projects', href: '/projects' },
        figs: [
          { stat: 'solar-mw' },
          { value: '32', label: 'hospitals and schools' },
          { value: '1,208', suffix: 'MW', label: 'of hydropower supported' },
          { value: '3', label: 'energy management systems' },
        ],
      },
      flag: {
        title: 'Solar power for 92 facilities',
        lead: 'Under a frame agreement we assessed and designed solar.',
        nums: [
          { value: '5.2', suffix: 'MW', label: 'installed' },
          { value: '1,600', label: 'panels' },
          { value: '76', label: 'schools' },
          { value: '263', suffix: 'kW', label: 'accessible sites' },
        ],
        barsHeading: 'Solar installed by province',
        barsHint: 'Select a bar to learn more.',
        bars: [
          { label: 'Province A', value: 2.7, note: 'The largest share.' },
          { label: 'Province B', value: 1500, note: 'Comma values format.' },
          { label: 'Province C', value: 1, note: 'The smallest.' },
        ],
        unit: ' MW',
        decimals: 1,
      },
      flagshipCards: [1, 2, 3, 4].map((n) => ({
        type: 'solar',
        meta1: `202${n}`,
        meta2: 'A client',
        title: `Flagship card ${n}`,
        figure: { value: String(n * 10), label: 'sites' },
        description: 'What the project covered.',
        points: list(['Site one', 'Site two']),
        ...(n === 1 && energyProject.docs[0] ? { project: energyProject.docs[0].id } : {}),
      })),
      viewAllLabel: 'View all CEMS projects',
      ownSites: [
        ['Naguman poultry sheds', 121, 'Hybrid'],
        ['Chamkani poultry shed', 48, '42 kW on-grid and 6 kW hybrid'],
        ['Florid Hotel Kalam', 24, 'Hybrid'],
      ].map(([name, kw, type]) => ({
        name,
        where: 'Peshawar',
        kw,
        type,
        description: 'What the system powers.',
        photos: [photo(m['cems-gear'] as number), photo(m['cems-energy-dark'] as number)],
      })),
      mediaTotals: [
        { source: 'sumKw', suffix: ' kW', label: 'installed at our own sites' },
        { source: 'siteCount', label: 'sites' },
        { source: 'typed', value: '2024', label: 'first systems switched on' },
      ],
      map: {
        types: energyTypes,
        sites: mapSites(['solar', 'assess']),
        extraStats: [{ value: '49', label: 'refugee villages' }],
      },
      journey: [
        await milestone(biz.energy as number, 0, 2019, 1),
        await milestone(biz.energy as number, 1, 2021, 1),
        await milestone(biz.energy as number, 2, 2024, 6),
      ],
      estimator: {
        enabled: true,
        eyebrow: 'Solar estimator',
        heading: 'How big a system do you need?',
        lead: 'Choose a building and see a rough size.',
        ctaLabel: 'Request a site assessment',
      },
      copy: {
        overview: section('Overview', 'Energy is where CEMS began', '', 'Overview'),
        services: section('Services', 'What we do', 'Five services.', 'Services'),
        approach: section('How we work', 'From survey to switch-on', 'One team.', 'How we work'),
        flagship: section(
          'Flagship projects',
          'Our flagship projects',
          'A selection.',
          'Flagship projects',
        ),
        media: section(
          'Our own solar',
          'Solar we built and run ourselves',
          'Our own farms.',
          'Our own solar',
        ),
        map: section(
          'Where we work',
          'Energy work in {districts} districts',
          'Filter by service.',
          'Where we work',
        ),
        journey: section('Journey', 'Our energy journey', '', 'Journey'),
        impact: section('Impact', 'What the work makes possible', '', 'Impact'),
        team: section('Team', 'The people behind the work', '', 'Team'),
        others: section('Other businesses', 'More from CEMS', ''),
      },
      _status: 'published',
    } as never,
  })

  // ---- MEP ------------------------------------------------------------------------------------
  const mepTypes = [
    { key: 'health', label: 'Healthcare', colour: '#d1362e' },
    { key: 'com', label: 'Commercial', colour: '#2e6fd1' },
  ]
  await payload.update({
    collection: 'businesses',
    id: biz.mep as number,
    overrideAccess: true,
    context: ctx,
    data: {
      ...common(
        'mep',
        'CEMS MEP',
        ['health', 'com', 'gov', 'power'],
        ['hvac', 'plumb', 'fire', 'elec', 'gas'],
      ),
      navSubtitle: 'Building services design and installation',
      hero: {
        titleLine1: 'Air, water, power and safety',
        titleLine2: 'for every building.',
        lead: 'We design and supervise mechanical, electrical and plumbing systems.',
        primaryButton: { label: 'Start a project', href: '/contact' },
        secondaryButton: { label: 'See our work', href: '#gallery' },
        figs: [
          { value: '100', suffix: '+', label: 'projects' },
          { value: '17', label: 'hospitals' },
          { value: '3', label: 'countries' },
          { value: '8', label: 'hydropower plants' },
        ],
      },
      flag: {
        title: 'MEP design for 17 hospitals',
        lead: 'Hospitals in three countries.',
        nums: [
          { value: '17', label: 'hospitals' },
          { value: '2,400', label: 'beds' },
          { value: '3', label: 'countries' },
          { value: '8', label: 'plants' },
        ],
        barsHeading: 'Hospitals by country',
        barsHint: 'Select a bar.',
        bars: [
          { label: 'Pakistan', value: 12, note: 'Most of our hospitals.' },
          { label: 'Saudi Arabia', value: 4, note: 'Four in the kingdom.' },
          { label: 'Oman', value: 1, note: 'One.' },
        ],
        unit: ' hospitals',
        decimals: 0,
      },
      flagshipCards: [1, 2].map((n) => ({
        type: 'health',
        meta1: '2023',
        meta2: 'A client',
        title: `MEP flagship ${n}`,
        figure: { value: String(n), label: 'sites' },
        description: 'What the project covered.',
        points: list(['Scope one']),
      })),
      viewAllLabel: 'View all CEMS projects',
      gallery: [1, 2, 3].map((n) => ({
        name: `Gallery project ${n}`,
        where: 'Peshawar',
        image: m['cems-gear'],
        sector: 'Healthcare',
        scope: 'Mechanical and electrical.',
        description: 'A description of the work.',
        points: list(['Design', 'Supervision']),
      })),
      mediaTotals: [
        { source: 'typed', value: '17', label: 'hospitals and medical complexes' },
        { source: 'typed', value: '8', label: 'hydropower plants' },
        { source: 'typed', value: '13', label: 'malls, towers and showrooms' },
      ],
      map: {
        types: mepTypes,
        sites: [
          ...mapSites(['health', 'com']),
          {
            location: abroad.saudi,
            label: 'Saudi Arabia',
            items: [{ type: 'com', text: 'Airport pumping stations' }],
          },
          { location: abroad.oman, label: 'Oman', items: [{ type: 'health', text: 'A hospital' }] },
        ],
        outsideLabel: 'Outside Pakistan',
      },
      journey: [
        await milestone(biz.mep as number, 0, 2017, 1),
        await milestone(biz.mep as number, 1, 2020, 1),
      ],
      copy: {
        overview: section('Overview', 'Design that works', '', 'Overview'),
        services: section('Services', 'What we do', '', 'Services'),
        approach: section('How we work', 'From brief to handover', '', 'How we work'),
        flagship: section('Flagship projects', 'Our flagship projects', '', 'Flagship projects'),
        media: section('Project gallery', 'Selected projects', '', 'Project gallery'),
        map: section(
          'Where we work',
          'MEP work in {districts} districts and {abroad} countries abroad',
          '',
          'Where we work',
        ),
        journey: section('Journey', 'Our MEP journey', '', 'Journey'),
        impact: section('Impact', 'What the work makes possible', '', 'Impact'),
        team: section('Team', 'The people behind the work', '', 'Team'),
        others: section('Other businesses', 'More from CEMS', ''),
      },
      _status: 'published',
    } as never,
  })

  // ---- O&M ------------------------------------------------------------------------------------
  const stations = Array.from({ length: 33 }, (_, k) => ({
    name: k === 4 ? 'Khyber Teaching Hospital' : `Station ${k + 1}`,
    endStation: k === 0 || k === 32 || k === 16,
    depot:
      k === 0 ? 'Hayatabad depot' : k === 16 ? 'Dabgari depot' : k === 32 ? 'Chamkani depot' : '',
    facts: list([`Fact about station ${k + 1}`]),
  }))
  const roadStops = [
    [2020, 8, 'The service opens', 0],
    [2020, 11, 'Our first contract', 1],
    [2024, 1, 'A busy year', 1],
    [2025, 12, 'A new tender', 1],
    [2026, 5, 'Doors contract', 2],
    [2026, 6, 'All three contracts', 3],
  ] as const
  const roadIds: number[] = []
  for (const [i, [year, month, , held]] of roadStops.entries()) {
    roadIds.push(
      await milestone(biz.om as number, i, year, month, {
        title: `${P}${biz.om}-${i}`,
        contractsHeld: held,
      }),
    )
  }
  await payload.update({
    collection: 'businesses',
    id: biz.om as number,
    overrideAccess: true,
    context: ctx,
    data: {
      ...common(
        'om',
        'CEMS O&M',
        ['power', 'water', 'gen', 'lift'],
        ['gen', 'pump', 'fuel', 'lift', 'door', 'elec'],
      ),
      navSubtitle: 'Operation and maintenance of critical infrastructure',
      hero: {
        titleLine1: 'Keeping the city moving,',
        titleLine2: 'every hour of every day.',
        lead: 'Since 2020, our work has helped carry more than 300M journeys by the end of 2024.',
        primaryButton: { label: 'Talk to us', href: '/contact' },
        secondaryButton: { label: 'See the route', href: '#where' },
        figs: [
          { stat: 'brt-journeys', label: 'journeys by the end of 2024' },
          { stat: 'brt-commuters', label: 'commuters a day' },
          { value: '3', suffix: ' of 3', label: 'contracts held' },
          { stat: 'brt-staff', label: 'CEMS staff' },
        ],
      },
      impact: [
        { stat: 'brt-journeys', label: 'journeys by the end of 2024' },
        { stat: 'brt-journeys-2024', label: 'journeys in 2024' },
        { stat: 'brt-commuters', label: 'commuters a day' },
        { stat: 'brt-staff', label: 'CEMS jobs' },
      ],
      flag: {
        title: 'The systems behind the journeys',
        lead: 'Every station needs power and pumps.',
        nums: [
          { stat: 'brt-journeys', label: 'journeys by the end of 2024' },
          { stat: 'brt-journeys-2024', label: 'journeys in 2024' },
          { stat: 'brt-commuters', label: 'commuters a day' },
          { stat: 'brt-staff', label: 'CEMS staff' },
        ],
      },
      viewAllLabel: 'View all CEMS projects',
      gallery: [1, 2, 3, 4].map((n) => ({
        name: `What we look after ${n}`,
        where: 'Since 2020',
        image: m['cems-gear'],
        sector: 'Generators contract',
        description: 'What the team keeps working.',
        points: list(['Planned maintenance', 'Fast repairs']),
      })),
      mediaTotals: [
        { source: 'typed', stat: 'brt-journeys', label: 'journeys by the end of 2024' },
        { source: 'typed', value: '3', suffix: ' of 3', label: 'maintenance contracts' },
        { source: 'typed', stat: 'brt-staff', label: 'CEMS staff' },
      ],
      journey: roadIds,
      om: {
        contracts: [
          ['gen', 'Generators, pumps and fuel', 'Renewed in June 2026', 'Won in November 2020'],
          ['lift', 'Lifts and escalators', 'Won in June 2026', ''],
          ['door', 'Platform screen doors', 'Won in May 2026', ''],
        ].map(([key, name, p2026, p2020]) => ({
          key,
          name,
          scope: 'What the contract covers.',
          won: 'Nov 2020',
          renewed: 'Jun 2026',
          term: 'Five years',
          pill2020: p2020,
          pill2026: p2026,
        })),
        story: [
          {
            year: 2020,
            held: 1,
            of: 3,
            heading: 'One contract',
            text: 'We won the first contract.\n\nWe grew.',
          },
          {
            year: 2026,
            held: 3,
            of: 3,
            heading: 'Today we hold all three',
            text: 'All three contracts.',
          },
        ],
        gantt: [
          ['Generators and allied services', '2020-11-01', '2031-11-01', '2020 to 2031'],
          ['Lifts and escalators', '2026-06-01', '2031-06-01', '2026 to 2031'],
          ['Platform screen doors', '2026-05-01', '2031-05-01', '2026 to 2031'],
        ].map(([label, start, end, barText]) => ({
          label,
          barText,
          scope: 'What this contract covers.',
          points: list(['First scope point', 'Second scope point']),
          start: `${start}T00:00:00.000Z`,
          end: `${end}T00:00:00.000Z`,
        })),
        stations,
        routeInfo: {
          heading: 'The whole route',
          subheading: 'From west to east',
          facts: list(['About 27 km', 'Three depots']),
        },
        routeFacts: [
          { label: 'km corridor', value: '27' },
          { label: 'depots', value: '3' },
          { label: 'services', value: '6' },
        ],
      },
      copy: {
        story: section(
          'Our BRT story',
          'One contract in 2020. All three in 2026.',
          '',
          'Our BRT story',
        ),
        journey: section('Our journey', 'From one contract to all three', '', 'Our journey'),
        overview: section('Overview', 'Infrastructure that works', '', 'Overview'),
        services: section('Services', 'What we do', '', 'Services'),
        approach: section('How we work', 'Always on', '', 'How we work'),
        flagship: section(
          'Flagship project',
          'The systems behind the journeys',
          '',
          'Flagship project',
        ),
        media: section('Gallery', 'What we look after', '', 'What we look after'),
        map: section('Where we work', 'Along the whole route', '', 'BRT route'),
        impact: section('Impact', 'What the work makes possible', '', 'Impact'),
        team: section('Team', 'The people behind the work', '', 'Team'),
        others: section('Other businesses', 'More from CEMS', ''),
      },
      _status: 'published',
    } as never,
  })
}
