import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { MAX_DELIVERY_ATTEMPTS, deliverEnquiry } from '@/lib/enquiry/deliver'
import { issueFormToken } from '@/lib/enquiry/guards'
import { processHotel, generousToday } from '@/lib/enquiry/hotel'
import {
  processContact,
  type PipelineDeps,
  type RawForm,
  type SubmitState,
} from '@/lib/enquiry/pipeline'
import { LIMITS, hit } from '@/lib/rate-limit'

const SECRET = 'int-test-form-secret-0123456789abcdef'
const stamp = Date.now()
const unique = (name: string) => `${name}-${stamp}`
const mail = (name: string) => `${name}-${stamp}@pipeline-test.example`

let payload: Payload
const created: (number | string)[] = []
const after: (() => Promise<void>)[] = []

const pass = async () => ({ success: true, errorCodes: [] })
const fail = async () => ({ success: false, errorCodes: ['invalid-input-response'] })

function deps(over: Partial<PipelineDeps> = {}): PipelineDeps {
  return {
    payload,
    ip: `198.51.100.${(stamp % 200) + 1}`,
    userAgent: 'vitest',
    salt: 'int-test-salt',
    formSecret: SECRET,
    turnstileSecret: 'x',
    verify: pass,
    afterResponse: (task) => after.push(task),
    queueRetry: async () => 1,
    deliver: async () => undefined,
    ...over,
  }
}

let counter = 0
const form = (over: Record<string, string> = {}): RawForm => ({
  js: '1',
  'cf-turnstile-response': 'token',
  name: 'Amina Khan',
  organisation: '',
  email: mail(unique(`a${++counter}`)),
  phone: '',
  business: 'energy',
  type: 'project',
  message: `We need solar ${unique(`m${counter}`)}`,
  consent: 'on',
  website: '',
  ...over,
})

async function track(state: SubmitState) {
  if (state.status !== 'success') return null
  const found = await payload.find({
    collection: 'enquiries',
    where: { reference: { equals: state.reference } },
    limit: 1,
    overrideAccess: true,
  })
  if (found.docs[0]) created.push(found.docs[0].id)
  return found.docs[0] ?? null
}

describe('enquiry pipeline', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  afterAll(async () => {
    for (const id of created) {
      await payload
        .delete({ collection: 'enquiries', id, overrideAccess: true })
        .catch(() => undefined)
    }
  })

  it('saves a valid enquiry with consent, a hashed address and a reference', async () => {
    const d = deps({ ip: '203.0.113.77' })
    const state = await processContact(d, form())
    expect(state.status).toBe('success')
    const doc = await track(state)
    expect(doc).toBeTruthy()
    expect(doc?.reference).toMatch(/^CEMS-/)
    expect(doc?.consent.given).toBe(true)
    expect(doc?.consent.text).toContain('agree')
    expect(doc?.source?.ipHash).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(doc)).not.toContain('203.0.113.77')
    expect(after).toHaveLength(1)
  })

  it('turns away a missing or invalid Turnstile token', async () => {
    const missing = await processContact(
      deps({ verify: async ({ token }) => (token ? pass() : fail()) }),
      form({ 'cf-turnstile-response': '' }),
    )
    expect(missing.status).toBe('verification')
    expect((await processContact(deps({ verify: fail }), form())).status).toBe('verification')
  })

  it('fills the honeypot: looks like success, stores nothing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const email = mail(unique('bot'))
    const state = await processContact(deps(), form({ email, website: 'http://spam.example' }))
    expect(state.status).toBe('success')
    const found = await payload.find({
      collection: 'enquiries',
      where: { email: { equals: email } },
      overrideAccess: true,
    })
    expect(found.totalDocs).toBe(0)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('honeypot'))
    expect(JSON.stringify(warn.mock.calls)).not.toContain(email)
    warn.mockRestore()
  })

  it('rejects invalid fields and header injection with the field names', async () => {
    const state = await processContact(
      deps(),
      form({ name: 'Eve\r\nBcc: x@example.com', message: 'no' }),
    )
    expect(state).toMatchObject({ status: 'invalid' })
    if (state.status === 'invalid')
      expect(state.fields).toEqual(expect.arrayContaining(['name', 'message']))
  })

  it('does not accept a missing consent', async () => {
    expect((await processContact(deps(), form({ consent: '' }))).status).toBe('invalid')
  })

  it('without scripts needs a valid, aged form token', async () => {
    const noJs = (token: string) => form({ js: '', 'cf-turnstile-response': '', formToken: token })
    const verify = vi.fn(pass)
    const now = Date.now()
    const fresh = issueFormToken(SECRET, 'contact', now)
    expect((await processContact(deps({ verify, now: () => now }), noJs(fresh))).status).toBe(
      'verification',
    )
    expect((await processContact(deps({ verify }), noJs(''))).status).toBe('verification')
    const aged = issueFormToken(SECRET, 'contact', now - 10_000)
    const ok = await processContact(deps({ verify, now: () => now }), noJs(aged))
    expect(ok.status).toBe('success')
    await track(ok)
    expect(verify).not.toHaveBeenCalled()
  })

  it('answers a double click with the same reference and one record', async () => {
    const values = form()
    const first = await processContact(deps({ ip: '198.51.100.201' }), values)
    const second = await processContact(deps({ ip: '198.51.100.201' }), values)
    expect(first.status).toBe('success')
    expect(second).toEqual(first)
    await track(first)
    const found = await payload.find({
      collection: 'enquiries',
      where: { email: { equals: values.email as string } },
      overrideAccess: true,
    })
    expect(found.totalDocs).toBe(1)
  })

  it('limits one address to 5 sends in 10 minutes: the 6th is refused', async () => {
    const d = () => deps({ ip: `192.0.2.${(stamp % 150) + 50}` })
    const results: string[] = []
    for (let i = 0; i < 6; i += 1) {
      const state = await processContact(d(), form())
      results.push(state.status)
      await track(state)
    }
    expect(results.slice(0, 5)).toEqual(Array(5).fill('success'))
    expect(results[5]).toBe('rate-limited')
  })

  it('limits one email to 3 sends in an hour: the 4th is refused', async () => {
    const email = mail(unique('same'))
    const results: string[] = []
    for (let i = 0; i < 4; i += 1) {
      // A different address each time, so only the email limit can stop it.
      const state = await processContact(
        deps({ ip: `100.64.${i}.${stamp % 250}` }),
        form({ email }),
      )
      results.push(state.status)
      await track(state)
    }
    expect(results).toEqual(['success', 'success', 'success', 'rate-limited'])
  })

  it('counts atomically on the real table', async () => {
    const subject = unique('atomic')
    const counts = await Promise.all(
      Array.from({ length: 4 }, () => hit(payload, LIMITS.email, subject)),
    )
    expect(counts.map((c) => c.count).sort()).toEqual([1, 2, 3, 4])
    expect(counts.filter((c) => c.allowed)).toHaveLength(3)
  })
})

describe('hotel enquiry', () => {
  const now = Date.UTC(2026, 11, 20, 12)
  const day = (offset: number) => new Date(now + offset * 86_400_000).toISOString().slice(0, 10)
  const hotelForm = (over: Record<string, string> = {}): RawForm => ({
    js: '1',
    'cf-turnstile-response': 'token',
    checkIn: day(10),
    checkOut: day(12),
    guests: '2',
    roomType: '',
    package: '',
    name: 'Bilal Shah',
    email: mail(unique(`h${++counter}`)),
    phone: '',
    message: '',
    consent: 'on',
    website: '',
    ...over,
  })
  const h = (over: Partial<PipelineDeps> = {}) =>
    deps({ now: () => now, ip: `203.0.113.${(stamp % 100) + 100}`, ...over })

  it('saves stay details and routes the record to the hotel', async () => {
    const state = await processHotel(h(), hotelForm())
    expect(state.status).toBe('success')
    const doc = await track(state)
    expect(doc?.business).toBe('hospitality')
    expect(doc?.type).toBe('hotel')
    expect(doc?.hotel?.guests).toBe(2)
    expect(doc?.hotel?.checkIn?.slice(0, 10)).toBe(day(10))
  })

  it.each([
    ['check-in in the past', { checkIn: day(-3), checkOut: day(1) }, 'checkIn'],
    ['check-out before check-in', { checkIn: day(5), checkOut: day(4) }, 'checkOut'],
    ['check-out the same day', { checkIn: day(5), checkOut: day(5) }, 'checkOut'],
    ['stay over 60 nights', { checkIn: day(5), checkOut: day(70) }, 'checkOut'],
    ['no dates', { checkIn: '', checkOut: '' }, 'checkIn'],
    ['0 guests', { guests: '0' }, 'guests'],
    ['51 guests', { guests: '51' }, 'guests'],
    ['an unknown room', { roomType: 'Presidential cave' }, 'roomType'],
  ])('rejects %s', async (_label, change, field) => {
    const state = await processHotel(h(), hotelForm(change))
    expect(state.status).toBe('invalid')
    if (state.status === 'invalid') expect(state.fields).toContain(field)
  })

  it('accepts exactly 60 nights and today', async () => {
    const state = await processHotel(h(), hotelForm({ checkIn: day(0), checkOut: day(60) }))
    expect(state.status).toBe('success')
    await track(state)
  })

  it('never calls a visitor’s local today a past date', () => {
    expect(generousToday(now)).toBe(day(-1))
  })
})

let seq = 0
describe('delivery and retries', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  async function saved(email: string) {
    const doc = await payload.create({
      collection: 'enquiries',
      data: {
        reference: `CEMS-T${String(++seq).padStart(2, '0')}${String(stamp).slice(-3)}`,
        name: 'Test Person',
        email,
        business: 'energy',
        type: 'project',
        message: 'Delivery test message',
        consent: { given: true, at: new Date().toISOString() },
        notification: { status: 'pending' },
        autoReply: { status: 'pending' },
      } as never,
      overrideAccess: true,
    })
    created.push(doc.id)
    return doc
  }

  it('records both statuses as sent', async () => {
    const doc = await saved(mail(unique('ok')))
    const result = await deliverEnquiry(payload, doc.id)
    expect(result.ok).toBe(true)
    const after = await payload.findByID({
      collection: 'enquiries',
      id: doc.id,
      overrideAccess: true,
    })
    expect(after.notification?.status).toBe('sent')
    expect(after.autoReply?.status).toBe('sent')
    expect(after.notification?.to).toBeTruthy()
    expect(after.attempts).toBe(1)
  })

  it('keeps the record, marks failures with a reason, and does not resend what went out', async () => {
    const doc = await saved('down@fail.invalid')
    let result = await deliverEnquiry(payload, doc.id)
    expect(result.ok).toBe(false)
    const after = await payload.findByID({
      collection: 'enquiries',
      id: doc.id,
      overrideAccess: true,
    })
    expect(after.notification?.status).toBe('failed')
    expect(after.autoReply?.status).toBe('failed')
    expect(after.notification?.error).toBeTruthy()
    for (let i = 1; i < MAX_DELIVERY_ATTEMPTS; i += 1)
      result = await deliverEnquiry(payload, doc.id)
    expect(result.attempts).toBe(MAX_DELIVERY_ATTEMPTS)
  })
})
