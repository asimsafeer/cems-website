/* eslint-disable @typescript-eslint/no-explicit-any -- seed data is written as plain objects and checked by Payload on save */
/**
 * Test content for the Hospitality and Poultry pages: rooms with 1, 3, 5 and 12 photos, a room nobody
 * is "suitable for", distances with equal km, one drive longer than an hour, consented and
 * unconsented reviews, two farms with the approved figures, long strings. Called from seed-pages.ts.
 * Throwaway databases only.
 */
import type { Payload } from 'payload'

import { lexicalFromBlocks } from './migrate/richtext'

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

const P = 'Pages: '
const list = (items: string[]) => items.map((text) => ({ text }))
const LONG = 'A very long unbroken heading word '.repeat(3) + 'Supercalifragilisticexpialidocious'

export async function seedVenuePages(payload: Payload, d: Deps): Promise<void> {
  const { m, biz, upsert, ctx } = d
  const published = { _status: 'published' }
  const photoPool = [
    'cems-gear',
    'cems-energy-dark',
    'cems-mep',
    'cems-om',
    'cems-hospitality',
    'cems-poultry',
  ]
  const pics = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ photo: m[photoPool[i % photoPool.length] as string] }))

  // ---- people ----------------------------------------------------------------------------------
  const person = async (name: string, title: string, bio: string) =>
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
          order: 10,
          ...published,
        },
      )
    ).id
  const hamza = await person(
    'Hamza Khan',
    'Head of CEMS Hospitality',
    'Leads Florid Hotel and its team in Kalam.',
  )
  const inam = await person(
    'Dr Inam',
    'Head of CEMS Poultry',
    'Leads farm operations and animal health across both farms.',
  )

  // ---- hotel collections -----------------------------------------------------------------------
  const rooms: [string, string, 'room' | 'hut', number | null, string[], number][] = [
    ['deluxe', 'Deluxe Room', 'room', 14, ['solo', 'couple', 'business'], 5],
    ['standard', 'Standard Room', 'room', 10, ['solo', 'couple', 'business'], 3],
    ['single', 'Single Hut', 'hut', 4, ['solo', 'couple'], 12],
    ['double', 'Double Family Hut', 'hut', 5, ['family'], 1],
    ['plain', 'A room that suits nobody in particular', 'room', null, [], 2],
  ]
  for (const [i, [slug, name, kind, count, who, photos]] of rooms.entries()) {
    await upsert(
      payload,
      'rooms',
      { slug: { equals: slug } },
      {
        slug,
        name: i === 4 ? `${P}${LONG}` : name,
        kind,
        ...(count !== null ? { count } : {}),
        location: 'Main building',
        strap: 'One line about the room',
        description: 'A description of the room, two sentences long. It is only test content.',
        highlights: list(['King-size bed', 'Valley views', 'Sitting area', 'Room service']),
        idealFor: 'Couples and small families',
        suitableFor: who,
        photos: pics(photos),
        order: (i + 1) * 10,
      },
    )
  }
  const icons = ['water', 'bell', 'wifi', 'cup', 'heat', 'sun', 'lift', 'laundry', 'park']
  for (const [i, icon] of icons.entries()) {
    await upsert(
      payload,
      'facilities',
      { name: { equals: `${P}Facility ${i + 1}` } },
      {
        name: `${P}Facility ${i + 1}`,
        caption: 'Small print',
        icon,
        order: (i + 1) * 10,
      },
    )
  }
  for (const [i, icon] of ['hut', 'sun', 'tree', 'park', 'mount', 'brief'].entries()) {
    await upsert(
      payload,
      'differentiators',
      { title: { equals: `${P}Different ${i + 1}` } },
      {
        title: `${P}Different ${i + 1}`,
        text: 'Why guests choose Florid, in a sentence.',
        icon,
        order: (i + 1) * 10,
      },
    )
  }
  for (const [i, n] of [1, 3, 6].entries()) {
    await upsert(
      payload,
      'experiences',
      { name: { equals: `${P}Experience ${i + 1}` } },
      {
        name: `${P}Experience ${i + 1}`,
        heading: 'A headline for the tab',
        description: 'What this experience is like. Test content.',
        points: list(['One point', 'Another point']),
        images: pics(n).map((row) => ({ image: row.photo })),
        order: (i + 1) * 10,
      },
    )
  }
  for (const [i, name] of [
    'Ushu Forest',
    'Mahodand Lake',
    'Kooh Lake',
    'Beshae Meadows',
    'Swat River',
    'Mankial',
    'Mastuj Lake',
    'River crossing',
  ].entries()) {
    await upsert(
      payload,
      'kalam-places',
      { name: { equals: `${P}${name}` } },
      {
        name: `${P}${name}`,
        description: 'Near Kalam',
        image: m[photoPool[i % photoPool.length] as string],
        order: (i + 1) * 10,
      },
    )
  }
  // Two rows share 13.4 km; one drive is longer than an hour; nothing is under 12 minutes.
  const distances: [string, number, number][] = [
    ['Ushu Forest', 3.9, 12],
    ['Boyun', 5.7, 21],
    ['Matiltan', 13.4, 34],
    ['Utror', 13.4, 51],
    ['Kundol Lake', 22.8, 62],
    ['Shahi Bagh', 33.6, 86],
    ['Mahodand Lake', 35.4, 87],
    ['Gabral Valley', 41, 111],
  ]
  for (const [i, [place, km, minutes]] of distances.entries()) {
    await upsert(
      payload,
      'kalam-distances',
      { place: { equals: `${P}${place}` } },
      {
        place: `${P}${place}`,
        km,
        minutes,
        order: (i + 1) * 10,
      },
    )
  }
  for (const [i, icon] of ['brief', 'map', 'school', 'heart'].entries()) {
    await upsert(
      payload,
      'packages',
      { name: { equals: `${P}Package ${i + 1}` } },
      {
        name: `${P}Package ${i + 1}`,
        summary: 'Who it is for.',
        icon,
        bullets: list(['One', 'Two', 'Three', 'Four']),
        enquire: true,
        order: (i + 1) * 10,
      },
    )
  }
  const review = (name: string, consent: boolean, i: number, extra: Record<string, unknown> = {}) =>
    upsert(
      payload,
      'reviews',
      { name: { equals: `${P}${name}` } },
      {
        name: `${P}${name}`,
        quote: `A review by ${name}. It was an excellent stay.`,
        consentGiven: consent,
        order: (i + 1) * 10,
        ...extra,
        ...(consent ? published : {}),
      },
    )
  await review('Guest A', true, 0, {
    role: 'Colonel',
    source: 'Google Reviews',
    reviewDate: '2026-03-01T00:00:00.000Z',
  })
  await review('Guest B', true, 1)
  await review('Guest C', true, 2)
  await review('Guest D', true, 3)
  // A review without consent must never reach the page, even when published.
  await payload
    .create({
      collection: 'reviews',
      data: {
        name: `${P}Guest NO CONSENT`,
        quote: 'This review has no recorded consent.',
        consentGiven: false,
        order: 50,
        _status: 'draft',
      } as never,
      overrideAccess: true,
      context: ctx,
      draft: true,
    })
    .catch(() => undefined)

  // ---- poultry collections ---------------------------------------------------------------------
  const farm = (
    name: string,
    sheds: number,
    birds: number,
    kw: number,
    note: string,
    since: number,
    milestone: string,
    order: number,
  ) =>
    upsert(
      payload,
      'farms',
      { name: { equals: `${P}${name}` } },
      {
        name: `${P}${name}`,
        tag: `Since ${since}`,
        place: `${name}, Peshawar`,
        image: m['cems-gear'],
        sheds,
        shedSizeFt: '400 x 50 ft',
        birdsPerFlock: birds,
        flocksPerYear: 6,
        solarKw: kw,
        solarNote: note,
        since,
        description: 'About the farm.',
        milestone,
        order,
      },
    )
  await farm(
    'Naguman farm',
    4,
    102000,
    121,
    'Hybrid, with battery backup',
    2021,
    'CEMS begins operating four controlled sheds at Naguman.',
    10,
  )
  await farm(
    'Chamkani farm',
    1,
    26000,
    48,
    '42 kW on-grid plus 6 kW hybrid',
    2022,
    'Our fifth shed opens at Chamkani.',
    20,
  )
  for (const [i, name] of ['Farm gate', 'Farm grounds', 'Shed door', 'Inside the shed'].entries()) {
    // The third layer has a very long name on purpose; look it up by that same name so a re-run updates it.
    const zoneName = i === 2 ? `${P}${LONG}` : `${P}${name}`
    await upsert(
      payload,
      'biosecurity-zones',
      { name: { equals: zoneName } },
      {
        name: zoneName,
        heading: 'What happens in this layer',
        description: 'A sentence about the layer.',
        checks: list(['First check', 'Second check', 'Third check', 'Fourth check']),
        order: (i + 1) * 10,
      },
    )
  }
  for (const [i, icon] of ['temp', 'air', 'hum', 'light', 'feed', 'water'].entries()) {
    await upsert(
      payload,
      'environment-items',
      { title: { equals: `${P}Environment ${i + 1}` } },
      {
        title: `${P}Environment ${i + 1}`,
        text: 'What is controlled and how.',
        icon,
        order: (i + 1) * 10,
      },
    )
  }
  for (const [i, timing] of [
    'Before arrival',
    'Day 1',
    'Weeks 1 to 5',
    'Around day 40',
    'About 3 weeks',
  ].entries()) {
    await upsert(
      payload,
      'cycle-steps',
      { title: { equals: `${P}Step ${i + 1}` } },
      {
        title: `${P}Step ${i + 1}`,
        timing,
        text: 'What happens at this step.',
        order: (i + 1) * 10,
      },
    )
  }

  // ---- the two business records ----------------------------------------------------------------
  const sec = (
    key: string,
    eyebrow: string,
    heading: string,
    lead = '',
    paragraphs: string[] = [],
    images: { image: number; caption?: string }[] = [],
  ) => ({ key, eyebrow, heading, lead, paragraphs: paragraphs.map((text) => ({ text })), images })
  const img = (name: string, caption?: string) => ({
    image: m[name] as number,
    ...(caption ? { caption } : {}),
  })

  await payload.update({
    collection: 'businesses',
    id: biz.hospitality as number,
    overrideAccess: true,
    context: ctx,
    data: {
      navSubtitle: 'Florid Hotel Kalam',
      hero: {
        titleLine1: 'Florid Hotel, Kalam',
        titleLine2: 'Where nature meets comfort',
        lead: 'Set in the heart of the Kalam Valley. Test content.',
        primaryButton: { label: 'Find your room', href: '#stay' },
        secondaryButton: { label: 'Contact the hotel', href: '#visit' },
        photos: [{ photo: m['cems-gear'] }],
      },
      hotel: {
        story: lexicalFromBlocks([
          { p: 'We believe a valley should never mean a compromise.' },
          { p: 'More story text.' },
        ]),
        aim: 'To be the first choice for travellers in the Kalam Valley.',
        solarTitle: 'Powered by the mountain sun',
        solarText: lexicalFromBlocks([
          { p: 'Florid is solar powered.' },
          { ul: ['Steady power', 'Clean energy', 'Less noise'] },
        ]),
        distanceHeading: 'How far from Florid?',
        distanceSource: 'Google Maps, checked January 2026',
        distanceNote: 'Times are approximate and depend on road and weather conditions.',
        visitIntro: 'Call or email us to book a room.',
        mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Florid+Hotel+Kalam',
        enquiryHeading: 'Send an enquiry',
        address: 'Jalbanr Road, near Tehsil Road, Kalam, Swat',
        included: list([
          'King-size bed and room heater',
          'Free breakfast and free Wi-Fi',
          'Full use of all hotel facilities',
        ]),
      },
      head: hamza,
      team: [hamza],
      sections: [
        sec(
          'story',
          'Our story',
          'Why CEMS entered hospitality',
          '',
          [],
          [img('cems-gear'), img('cems-energy-dark'), img('cems-mep')],
        ),
        sec(
          'different',
          'Why Florid',
          'What makes Florid different',
          'What sets it apart.',
          [],
          [img('cems-om', 'The main building and lawns')],
        ),
        sec(
          'stay',
          'Rooms and huts',
          'Find your stay',
          'Choose from {rooms} rooms in the main building or {huts} private huts. Tell us who is travelling.',
        ),
        sec('facilities', 'Facilities', 'Comfort, taken care of', 'Everything you need.'),
        sec(
          'experiences',
          'Dining and events',
          'More than a place to stay',
          'Fresh food and open lawns.',
        ),
        sec(
          'kalam',
          'Explore Kalam',
          'Kalam on your doorstep',
          'Kalam lies high in the Swat Valley.',
          ['Approximate distances and drive times from the hotel.', 'Times are approximate.'],
        ),
        sec(
          'power',
          'Solar power',
          'Powered by the mountain sun',
          '',
          [],
          [img('cems-energy-dark', 'The solar canopy')],
        ),
        sec(
          'packages',
          'Packages',
          'Packages for every kind of trip',
          'Every package is tailored to your group.',
        ),
        sec('reviews', 'Guest reviews', 'What our guests say', '', [], [img('cems-poultry')]),
        sec(
          'team',
          'Team',
          'The people behind Florid',
          'A dedicated team.',
          ['Leads Florid Hotel and its team in Kalam.'],
          [img('cems-hospitality', 'Team Florid')],
        ),
        sec('visit', 'Visit us', 'Plan your stay at Florid', '', [
          'Bookings are confirmed by phone or email.',
        ]),
        sec('others', '', 'Other CEMS businesses', 'Florid Hotel is one of five CEMS businesses.'),
      ],
      ...published,
    } as never,
  })

  await payload.update({
    collection: 'businesses',
    id: biz.poultry as number,
    overrideAccess: true,
    context: ctx,
    data: {
      navSubtitle: 'Broiler production and food security',
      contactEmail: 'connect@cemsglobal.org',
      hero: {
        titleLine1: 'Healthy broilers from',
        titleLine2: '*controlled, biosecure* sheds.',
        lead: 'CEMS Poultry raises broiler chickens in {shedsWord} climate-controlled sheds at Naguman and Chamkani, near Peshawar.',
        primaryButton: { label: 'How we protect our flocks', href: '#biosecurity' },
        secondaryButton: { label: 'Talk to CEMS Poultry', href: '#contact' },
        photos: [{ photo: m['cems-gear'] }, { photo: m['cems-mep'] }, { photo: m['cems-om'] }],
      },
      farm: {
        pillars: [
          { title: 'Biosecure by design', text: 'Layers of protection keep disease away.' },
          { title: 'A controlled climate', text: 'Temperature and air are managed every day.' },
          {
            title: 'Power that stays on',
            text: '{kw} kW of solar, with battery backup, keeps fans running.',
          },
        ],
        betweenEyebrow: 'Between every flock',
        betweenHeading: 'A clean start for every new flock',
        betweenFlocks: list([
          'Empty: All birds leave the shed together.',
          'Clear: Old litter is removed from the site.',
          'Wash and disinfect: Floors, walls, feeders and water lines.',
          'Rest and prepare: The shed dries and rests.',
        ]),
        solarText: lexicalFromBlocks([{ p: 'A controlled shed depends on electricity.' }]),
        teamNote: 'About 30 people',
        teamNoteRole: 'Farm and animal health teams',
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
      },
      head: inam,
      team: [inam],
      sections: [
        sec('approach', 'Our approach', 'Farming with an engineer’s discipline', '', [
          'Chicken is the most affordable source of protein.',
          'We began farming at Naguman in 2021.',
        ]),
        sec(
          'biosecurity',
          'Biosecurity',
          'Four layers of protection around every flock',
          'Select a layer to see what we do.',
          ['We place and remove each shed’s birds together.'],
          [img('cems-energy')],
        ),
        sec(
          'environment',
          'A controlled climate',
          'What a controlled shed manages',
          'Sensors, fans and heaters.',
          ['Targets are set by our animal health team.'],
        ),
        sec(
          'farms',
          'Our farms',
          '{FarmsWord} farms, {shedsWord} sheds',
          'Together our sheds have room for {birds} birds in each flock.',
        ),
        sec(
          'cycle',
          'The flock cycle',
          'From day-old chick to market',
          'Each shed runs {flocksWord} flocks a year.',
        ),
        sec('solar', 'Solar power', 'Powered by the sun', '', [], [img('cems-energy-dark')]),
        sec('team', 'Our team', 'The people behind our flocks', 'Farm managers and shed teams.', [
          'Leads farm operations and animal health.',
          'Shed staff and support teams.',
        ]),
        sec('others', '', 'Other CEMS businesses', 'Our farms draw on the rest of CEMS.'),
        sec('contact', '', 'Interested in working with CEMS Poultry?', '', [
          'We welcome enquiries from buyers, suppliers and partners.',
        ]),
      ],
      ...published,
    } as never,
  })
}
