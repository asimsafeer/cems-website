/** Steps 3: the hotel (rooms, facilities, differentiators, experiences, places, distances, packages, reviews) and the poultry farms. */
import { iconKeys, type IconSet } from '@/icons/registry'

import type { Migration } from '../context'
import { raw } from '../data'
import { mediaId, slugOf } from './reference'

const needIcon = (set: IconSet, key: string, where: string): string => {
  if (!iconKeys(set).includes(key))
    throw new Error(`${where}: icon "${key}" is not in the ${set} icon set`)
  return key
}

/** The timeline line under each farm's start year (from the prototype's "tl" block). */
const FARM_MILESTONES: Record<string, string> = {
  Naguman: 'CEMS begins operating four controlled sheds at Naguman.',
  Chamkani: 'Our fifth shed opens at Chamkani.',
}

export async function importHotel(m: Migration): Promise<void> {
  const pic = raw<Record<string, string>>('hospitality', 'PIC')
  for (const [index, room] of raw<
    {
      id: string
      n: string
      where: string
      strap: string
      d: string
      f: string[]
      ideal: string
      who: string[]
      pics: string[]
    }[]
  >('hospitality', 'ROOMS').entries()) {
    const prefix = pic[room.id]
    if (!prefix) throw new Error(`No photo prefix for room ${room.id}`)
    await m.upsert({
      collection: 'rooms',
      key: room.id,
      where: { slug: { equals: room.id } },
      label: room.n,
      data: {
        name: room.n,
        slug: room.id,
        location: room.where,
        strap: room.strap,
        description: room.d,
        highlights: room.f.map((text) => ({ text })),
        idealFor: room.ideal,
        suitableFor: room.who,
        kind: /hut/i.test(room.n) ? 'hut' : 'room',
        photos: room.pics.map((_alt, i) => ({ photo: mediaId(m, `hosp/${prefix}-${i + 1}.jpg`) })),
        order: (index + 1) * 10,
      },
    })
  }
  m.flag(
    'Hotel',
    'Rooms: how many of each type',
    'The prototype gives 33 rooms and huts in all but not the split between Deluxe and Standard (plan README section 5, item 12). Room counts are left empty.',
  )

  for (const [index, [icon, name, caption]] of raw<[string, string, string][]>(
    'hospitality',
    'FAC',
  ).entries()) {
    await m.upsert({
      collection: 'facilities',
      key: slugOf(name),
      where: { name: { equals: name } },
      data: {
        name,
        caption,
        icon: needIcon('hospitality', icon, `facility ${name}`),
        order: (index + 1) * 10,
      },
    })
  }
  for (const [index, [icon, title, text]] of raw<[string, string, string][]>(
    'hospitality',
    'DIFF',
  ).entries()) {
    await m.upsert({
      collection: 'differentiators',
      key: slugOf(title),
      where: { title: { equals: title } },
      data: {
        title,
        text,
        icon: needIcon('hospitality', icon, `difference ${title}`),
        order: (index + 1) * 10,
      },
    })
  }
  for (const [index, exp] of raw<
    { t: string; h: string; d: string; l: string[]; p: [string, string][] }[]
  >('hospitality', 'EXP').entries()) {
    await m.upsert({
      collection: 'experiences',
      key: slugOf(exp.t),
      where: { name: { equals: exp.t } },
      data: {
        name: exp.t,
        heading: exp.h,
        description: exp.d,
        points: exp.l.map((text) => ({ text })),
        images: exp.p.map(([file]) => ({ image: mediaId(m, `hosp/${file}.jpg`) })),
        order: (index + 1) * 10,
      },
    })
  }
  for (const [index, [file, name, caption]] of raw<[string, string, string][]>(
    'hospitality',
    'KAL',
  ).entries()) {
    await m.upsert({
      collection: 'kalam-places',
      key: slugOf(name),
      where: { name: { equals: name } },
      data: {
        name,
        description: caption,
        image: mediaId(m, `hosp/${file}.jpg`),
        order: (index + 1) * 10,
      },
    })
  }
  for (const [index, [place, km, minutes]] of raw<[string, number, number][]>(
    'hospitality',
    'DIST',
  ).entries()) {
    await m.upsert({
      collection: 'kalam-distances',
      key: slugOf(place),
      where: { place: { equals: place } },
      data: { place, km, minutes, order: (index + 1) * 10 },
    })
  }
  m.flag(
    'Hotel',
    'Distances and travel times',
    'The prototype gives no source for the 8 distances. CEMS to say where they come from (shown on the page).',
  )
  for (const [index, [icon, name, summary, bullets]] of raw<[string, string, string, string[]][]>(
    'hospitality',
    'PKG',
  ).entries()) {
    await m.upsert({
      collection: 'packages',
      key: slugOf(name),
      where: { name: { equals: name } },
      data: {
        name,
        summary,
        icon: needIcon('hospitality', icon, `package ${name}`),
        bullets: bullets.map((text) => ({ text })),
        enquire: true,
        order: (index + 1) * 10,
      },
    })
  }
  for (const [index, [quote, name]] of raw<[string, string][]>('hospitality', 'REV').entries()) {
    await m.upsert({
      collection: 'reviews',
      key: slugOf(name),
      // A review names a guest, so it stays a draft until written consent is recorded (decision D15).
      forceDraft: true,
      where: { name: { equals: name } },
      data: { quote, name, consentGiven: false, order: (index + 1) * 10 },
    })
  }
  m.flag(
    'Hotel',
    'The 4 guest reviews',
    'Each names a guest. They stay drafts until CEMS records written consent for each (decision D15).',
  )
}

export async function importPoultry(m: Migration): Promise<void> {
  const solar = new Map(
    raw<[string, string, number, string][]>('poultry', 'KW').map(([name, , kw, note]) => [
      name,
      { kw, note },
    ]),
  )
  for (const [index, farm] of raw<
    {
      n: string
      img: string
      alt: string
      tag: string
      w: string
      s: [string, string][]
      d: string
    }[]
  >('poultry', 'FARMS').entries()) {
    const stat = (label: RegExp) => farm.s.find(([, l]) => label.test(l))?.[0]
    const shedCount = Number(stat(/shed/) ?? 0)
    const flock = Number((stat(/per flock/) ?? '0').replace(/,/g, ''))
    const flocks = Number(stat(/flocks a year/) ?? 0)
    const key = farm.n.split(' ')[0] as string
    const sol = solar.get(key)
    const since = /\d{4}/.exec(farm.tag)?.[0]
    await m.upsert({
      collection: 'farms',
      key: slugOf(farm.n),
      where: { name: { equals: farm.n } },
      data: {
        name: farm.n,
        tag: farm.tag,
        place: farm.w,
        image: mediaId(m, farm.img.replace(/^assets\//, '')),
        sheds: shedCount,
        shedSizeFt: (stat(/each shed|shed size/) ?? '').replace('×', 'x'),
        birdsPerFlock: flock,
        flocksPerYear: flocks,
        solarKw: sol?.kw,
        solarNote: sol?.note,
        ...(since ? { since: Number(since) } : {}),
        description: farm.d,
        milestone: FARM_MILESTONES[key],
        order: (index + 1) * 10,
      },
    })
  }
  for (const [index, zone] of raw<{ n: string; t: string; d: string; l: string[] }[]>(
    'poultry',
    'ZONES',
  ).entries()) {
    await m.upsert({
      collection: 'biosecurity-zones',
      key: slugOf(zone.n),
      where: { name: { equals: zone.n } },
      data: {
        name: zone.n,
        heading: zone.t,
        description: zone.d,
        checks: zone.l.map((text) => ({ text })),
        order: (index + 1) * 10,
      },
    })
  }
  for (const [index, [icon, title, text]] of raw<[string, string, string][]>(
    'poultry',
    'ENV',
  ).entries()) {
    await m.upsert({
      collection: 'environment-items',
      key: slugOf(title),
      where: { title: { equals: title } },
      data: {
        title,
        text,
        icon: needIcon('environment', icon, `environment ${title}`),
        order: (index + 1) * 10,
      },
    })
  }
  for (const [index, [timing, title, text]] of raw<[string, string, string][]>(
    'poultry',
    'CYC',
  ).entries()) {
    await m.upsert({
      collection: 'cycle-steps',
      key: slugOf(title),
      where: { title: { equals: title } },
      data: { title, timing, text, order: (index + 1) * 10 },
    })
  }
  m.flag(
    'Poultry',
    'Biosecurity practices',
    'Written from the prototype; CEMS (Dr Inam) to confirm they match what the farms do (plan README section 5, item 13).',
  )
}
