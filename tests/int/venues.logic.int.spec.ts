/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just built */
import { describe, expect, it } from 'vitest'

import { layerHeading, layerInsets, layerLabel } from '@/lib/biosecurity'
import { barPercent, countLine, filterByLimit, formatDuration, maxKm } from '@/lib/hotel-distances'
import {
  fillRoomCounts,
  fitFor,
  pickRoomAfterFilter,
  roomTotals,
  swipeDirection,
  wrapIndex,
} from '@/lib/hotel-rooms'
import {
  MAX_NIGHTS,
  hotelEnquirySchema,
  localIsoDay,
  submitHotelEnquiry,
  validateStay,
} from '@/lib/hotelEnquiry'
import {
  cycleDashes,
  farmTotals,
  kwBars,
  numberWord,
  sharePercent,
  startYears,
} from '@/lib/poultry-stats'
import { reviewMeta, visibleReviews } from '@/lib/reviews'

const DIST = [
  { place: 'Ushu Forest', km: 3.9, minutes: 12 },
  { place: 'Boyun', km: 5.7, minutes: 21 },
  { place: 'Matiltan', km: 13.4, minutes: 34 },
  { place: 'Utror', km: 17.8, minutes: 51 },
  { place: 'Kundol Lake', km: 22.8, minutes: 62 },
  { place: 'Shahi Bagh', km: 33.6, minutes: 86 },
  { place: 'Mahodand Lake', km: 35.4, minutes: 87 },
  { place: 'Gabral Valley', km: 41, minutes: 111 },
]

describe('distances', () => {
  it('formats times', () => {
    expect(formatDuration(12)).toBe('12 min')
    expect(formatDuration(62)).toBe('1 h 2 min')
    expect(formatDuration(60)).toBe('1 h')
    expect(formatDuration(111)).toBe('1 h 51 min')
    expect(formatDuration(120)).toBe('2 h')
    expect(formatDuration(-5)).toBe('0 min')
    expect(formatDuration(Number.NaN)).toBe('0 min')
  })
  it('computes the maximum from the data and recomputes when it changes', () => {
    expect(maxKm(DIST)).toBe(41)
    expect(maxKm([...DIST, { place: 'Far', km: 80, minutes: 200 }])).toBe(80)
    expect(maxKm([])).toBe(0)
  })
  it('bars are km over the maximum, never NaN, equal km are equal', () => {
    expect(barPercent(41, 41)).toBe(100)
    expect(barPercent(20.5, 41)).toBeCloseTo(50)
    expect(barPercent(5, 0)).toBe(0)
    expect(barPercent(Number.NaN, 10)).toBe(0)
    expect(barPercent(50, 10)).toBe(100)
    expect(barPercent(7, 14)).toBe(barPercent(7, 14))
  })
  it('chips filter with 0, 1 and all results', () => {
    expect(filterByLimit(DIST, null)).toHaveLength(8)
    expect(filterByLimit(DIST, 30)).toHaveLength(2)
    expect(filterByLimit(DIST, 60).map((r) => r.place)).toEqual([
      'Ushu Forest',
      'Boyun',
      'Matiltan',
      'Utror',
    ])
    expect(filterByLimit(DIST, 90)).toHaveLength(7)
    expect(filterByLimit(DIST, 5)).toHaveLength(0)
    expect(filterByLimit([{ minutes: 5 }], 5)).toHaveLength(1)
    expect(filterByLimit([], 30)).toEqual([])
  })
  it('writes the count line', () => {
    expect(countLine(3, 8, 'Showing {shown} of {total} places')).toBe('Showing 3 of 8 places')
  })
})

describe('rooms', () => {
  const rooms = [
    { suitableFor: ['solo', 'couple', 'business'] },
    { suitableFor: ['solo', 'couple'] },
    { suitableFor: ['family'] },
    { suitableFor: [] },
  ]
  it('marks fit and not-fit, and "all" is neutral', () => {
    expect(fitFor(rooms[0]!, 'all')).toBe('neutral')
    expect(fitFor(rooms[0]!, 'business')).toBe('fit')
    expect(fitFor(rooms[1]!, 'business')).toBe('not-fit')
    expect(fitFor(rooms[3]!, 'solo')).toBe('not-fit')
  })
  it('keeps the room when it still fits, else the first match, else stays', () => {
    expect(pickRoomAfterFilter(rooms, 1, 'solo')).toBe(1)
    expect(pickRoomAfterFilter(rooms, 1, 'family')).toBe(2)
    expect(pickRoomAfterFilter(rooms, 3, 'all')).toBe(3)
    expect(pickRoomAfterFilter([{ suitableFor: ['solo'] }], 0, 'family')).toBe(0)
    expect(pickRoomAfterFilter([], 5, 'solo')).toBe(0)
    expect(pickRoomAfterFilter(rooms, 99, 'all')).toBe(3)
  })
  it('wraps indexes for any count, including 1 and 12 photos', () => {
    expect(wrapIndex(-1, 5)).toBe(4)
    expect(wrapIndex(5, 5)).toBe(0)
    expect(wrapIndex(-1, 12)).toBe(11)
    expect(wrapIndex(3, 1)).toBe(0)
    expect(wrapIndex(3, 0)).toBe(0)
  })
  it('swipes only past 40 px', () => {
    expect(swipeDirection(-41)).toBe(1)
    expect(swipeDirection(41)).toBe(-1)
    expect(swipeDirection(40)).toBe(0)
    expect(swipeDirection(-40)).toBe(0)
    expect(swipeDirection(0)).toBe(0)
  })
  it('adds up counts per kind and refuses a half-filled list', () => {
    expect(
      roomTotals([
        { kind: 'room', count: 14 },
        { kind: 'room', count: 10 },
        { kind: 'hut', count: 5 },
        { kind: 'hut', count: 4 },
      ]),
    ).toEqual({ rooms: 24, huts: 9 })
    expect(
      roomTotals([
        { kind: 'room', count: 14 },
        { kind: 'room', count: null },
      ]).rooms,
    ).toBeNull()
    expect(roomTotals([]).huts).toBeNull()
  })
  it('fills tokens and drops a sentence it cannot fill', () => {
    const text = 'Choose from {rooms} rooms or {huts} private huts. Tell us who is travelling.'
    expect(fillRoomCounts(text, { rooms: 24, huts: 9 })).toBe(
      'Choose from 24 rooms or 9 private huts. Tell us who is travelling.',
    )
    expect(fillRoomCounts(text, { rooms: 24, huts: null })).toBe('Tell us who is travelling.')
    expect(fillRoomCounts('No tokens here.', { rooms: null, huts: null })).toBe('No tokens here.')
  })
})

describe('reviews', () => {
  const base = { quote: 'Lovely', name: 'A guest' }
  it('shows only consented, published reviews', () => {
    const rows = [
      { ...base, consentGiven: true, _status: 'published' },
      { ...base, name: 'B', consentGiven: false, _status: 'published' },
      { ...base, name: 'C', consentGiven: true, _status: 'draft' },
      { ...base, name: 'D', consentGiven: null },
      { ...base, name: 'E', consentGiven: true },
      { quote: ' ', name: 'F', consentGiven: true },
    ]
    expect(visibleReviews(rows).map((r) => r.name)).toEqual(['A guest', 'E'])
    expect(visibleReviews([])).toEqual([])
  })
  it('writes only the meta that exists', () => {
    expect(reviewMeta({})).toBe('')
    expect(reviewMeta({ role: 'Colonel' })).toBe('Colonel')
    expect(
      reviewMeta({
        role: 'Colonel',
        source: 'Google Reviews',
        reviewDate: '2026-03-15T00:00:00.000Z',
      }),
    ).toBe('Colonel · Google Reviews, March 2026')
    expect(reviewMeta({ source: 'Email', reviewDate: 'garbage' })).toBe('Email')
  })
})

describe('hotel enquiry', () => {
  const today = '2026-12-17'
  it('checks the dates', () => {
    expect(validateStay('2026-12-17', '2026-12-18', today)).toEqual({})
    expect(validateStay('2026-12-16', '2026-12-18', today).checkIn).toBe('check-in-past')
    expect(validateStay('2026-12-20', '2026-12-20', today).checkOut).toBe('check-out-before')
    expect(validateStay('2026-12-20', '2026-12-19', today).checkOut).toBe('check-out-before')
    expect(validateStay('', '', today)).toEqual({
      checkIn: 'check-in-missing',
      checkOut: 'check-out-missing',
    })
    expect(validateStay('2026-12-17', '2027-02-14', today)).toEqual({}) // 59 nights
    expect(validateStay('2026-12-17', `2027-02-${14 + 1}`, today)).toEqual({}) // 60 nights
    expect(validateStay('2026-12-17', '2027-02-16', today).checkOut).toBe('too-long') // 61
    expect(MAX_NIGHTS).toBe(60)
    expect(validateStay('2026-13-40', '2026-12-18', today).checkIn).toBe('check-in-missing')
  })
  it('formats today in local time', () => {
    expect(localIsoDay(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
  const valid = {
    checkIn: '2026-12-20',
    checkOut: '2026-12-22',
    guests: 2,
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    consent: true as const,
  }
  it('validates guests, email, name, consent and honeypot', () => {
    expect(hotelEnquirySchema.safeParse(valid).success).toBe(true)
    for (const guests of [0, 51, 1.5, -1]) {
      expect(hotelEnquirySchema.safeParse({ ...valid, guests }).success).toBe(false)
    }
    for (const guests of [1, 50]) {
      expect(hotelEnquirySchema.safeParse({ ...valid, guests }).success).toBe(true)
    }
    expect(hotelEnquirySchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false)
    expect(hotelEnquirySchema.safeParse({ ...valid, name: 'A' }).success).toBe(false)
    expect(hotelEnquirySchema.safeParse({ ...valid, consent: false }).success).toBe(false)
    expect(hotelEnquirySchema.safeParse({ ...valid, website: 'bot' }).success).toBe(false)
    expect(hotelEnquirySchema.safeParse({ ...valid, phone: 'abc' }).success).toBe(false)
  })
  it('has no success path until Phase 8', async () => {
    expect(await submitHotelEnquiry(valid)).toEqual({ ok: false, code: 'not-available' })
    expect(await submitHotelEnquiry({ ...valid, email: 'x' })).toEqual({
      ok: false,
      code: 'invalid',
    })
  })
})

describe('poultry totals', () => {
  const naguman = {
    name: 'Naguman',
    sheds: 4,
    birdsPerFlock: 102000,
    flocksPerYear: 6,
    solarKw: 121,
    since: 2021,
  }
  const chamkani = {
    name: 'Chamkani',
    sheds: 1,
    birdsPerFlock: 26000,
    flocksPerYear: 6,
    solarKw: 48,
    since: 2022,
  }
  it('adds up the approved figures', () => {
    const t = farmTotals([naguman, chamkani])
    expect(t.farms).toBe(2)
    expect(t.sheds).toBe(5)
    expect(t.birdsPerFlock).toBe(128000)
    expect(t.flocksPerYear).toBe(6)
    expect(t.birdsPerYear).toBe(768000)
    expect(102000 * 6 + 26000 * 6).toBe(768000)
    expect(t.solarKw).toBe(169)
  })
  it('changes with the data', () => {
    const t = farmTotals([
      { ...naguman, birdsPerFlock: 100000 },
      chamkani,
      { ...chamkani, name: 'Third', flocksPerYear: 5 },
    ])
    expect(t.farms).toBe(3)
    expect(t.flocksPerYear).toBeNull()
    expect(t.flocksRange).toEqual({ min: 5, max: 6 })
    expect(t.birdsPerYear).toBe(100000 * 6 + 26000 * 6 + 26000 * 5)
  })
  it('copes with no farms and missing numbers', () => {
    const t = farmTotals([])
    expect(t).toMatchObject({
      farms: 0,
      sheds: 0,
      birdsPerFlock: 0,
      birdsPerYear: 0,
      solarKw: 0,
      flocksPerYear: null,
    })
    expect(farmTotals([{ ...naguman, solarKw: null }]).solarKw).toBe(0)
  })
  it('shares and bars use the data, not 169', () => {
    expect(sharePercent(102000, 128000)).toBe(79.7)
    expect(sharePercent(26000, 128000)).toBe(20.3)
    expect(sharePercent(1, 0)).toBe(0)
    const bars = kwBars([naguman, chamkani], 'Total')
    expect(bars.map((b) => b.kw)).toEqual([121, 48, 169])
    expect(bars[0]!.percent).toBeCloseTo(71.6, 1)
    expect(bars.at(-1)).toMatchObject({ percent: 100, total: true })
    expect(kwBars([{ name: 'x', solarKw: null }], 'Total')).toEqual([])
    expect(kwBars([naguman, { ...chamkani, solarKw: 0 }], 'Total').map((b) => b.label)).toEqual([
      'Naguman',
      'Total',
    ])
  })
  it('timeline years, cycle dashes and number words', () => {
    expect(startYears([chamkani, naguman, { since: 2021 }, { since: null }])).toEqual([2021, 2022])
    expect(cycleDashes(6)).toBe(6)
    expect(cycleDashes(null)).toBe(0)
    expect(cycleDashes(40)).toBe(12)
    expect(cycleDashes(-2)).toBe(0)
    expect(numberWord(5)).toBe('Five')
    expect(numberWord(128)).toBe('128')
  })
})

describe('biosecurity layers', () => {
  it('labels say "Layer N of 4"', () => {
    expect(layerLabel(1, 4, 'Farm grounds')).toBe('Layer 2 of 4: Farm grounds')
    expect(layerHeading(3, 4, 'Inside the shed')).toBe('Layer 4 of 4 · Inside the shed')
  })
  it('four layers nest with the approved insets', () => {
    expect(layerInsets(4)).toEqual([
      { top: 0, side: 0, bottom: 0 },
      { top: 13, side: 9, bottom: 9 },
      { top: 27, side: 18, bottom: 18 },
      { top: 41, side: 27, bottom: 27 },
    ])
  })
  it('other counts still nest, and 0 or 1 is safe', () => {
    expect(layerInsets(0)).toEqual([])
    expect(layerInsets(1)).toEqual([{ top: 0, side: 0, bottom: 0 }])
    const six = layerInsets(6)
    expect(six[5]).toEqual({ top: 41, side: 27, bottom: 27 })
    expect(six.every((inset, i) => i === 0 || inset.top >= six[i - 1]!.top)).toBe(true)
  })
})

describe('poultry wording tokens', () => {
  const farms = [
    {
      name: 'Naguman farm',
      sheds: 4,
      birdsPerFlock: 102000,
      flocksPerYear: 6,
      solarKw: 121,
      since: 2021,
    },
    {
      name: 'Chamkani farm',
      sheds: 1,
      birdsPerFlock: 26000,
      flocksPerYear: 6,
      solarKw: 48,
      since: 2022,
    },
  ]
  it('fills the approved wording from the farms', async () => {
    const { poultryTokens } = await import('@/lib/poultry-stats')
    const { fillTokens } = await import('@/lib/pages/shared')
    const tokens = poultryTokens(farms)
    expect(fillTokens('{FarmsWord} farms, {shedsWord} sheds', tokens)).toBe('Two farms, five sheds')
    expect(fillTokens('room for {birds} birds in each flock', tokens)).toBe(
      'room for 128,000 birds in each flock',
    )
    expect(fillTokens('{FlocksWord} cycles a year', tokens)).toBe('Six cycles a year')
    expect(fillTokens('{kw} kW of solar', tokens)).toBe('169 kW of solar')
    expect(fillTokens('{birdsYear} birds a year', tokens)).toBe('768,000 birds a year')
    expect(fillTokens('{farmList}, Peshawar', tokens)).toBe(
      'Naguman (four sheds) and Chamkani (one shed), Peshawar',
    )
  })
  it('follows an edited farm and never invents a flock count', async () => {
    const { poultryTokens } = await import('@/lib/poultry-stats')
    const tokens = poultryTokens([farms[0]!, { ...farms[1]!, flocksPerYear: 8, sheds: 2 }])
    expect(tokens.sheds).toBe('6')
    expect(tokens.flocks).toBe('6 to 8')
    expect(tokens.FlocksWord).toBe('6 to 8')
    expect(poultryTokens([]).sheds).toBe('0')
  })
})

describe('emphasis marks', () => {
  it('splits marked words and leaves the rest', async () => {
    const { splitEmphasis } = await import('@/lib/emphasis')
    expect(splitEmphasis('*controlled, biosecure* sheds.')).toEqual([
      { text: 'controlled, biosecure', em: true },
      { text: ' sheds.', em: false },
    ])
    expect(splitEmphasis('plain')).toEqual([{ text: 'plain', em: false }])
    expect(splitEmphasis('a *b* c *d*')).toHaveLength(4)
    expect(splitEmphasis('5 * 3')).toEqual([{ text: '5 * 3', em: false }])
    expect(splitEmphasis('')).toEqual([])
  })
})
