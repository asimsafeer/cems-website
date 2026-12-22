import { describe, expect, it } from 'vitest'

import {
  FORM_TOKEN_MAX_AGE_MS,
  checkFormToken,
  clientIp,
  hashWithSalt,
  issueFormToken,
  makeReference,
} from '@/lib/enquiry/guards'
import { resolveInbox } from '@/lib/enquiry/routing'
import { contactSchema, sanitisePrefill } from '@/lib/enquiry/schema'
import {
  buildAutoReply,
  buildNotification,
  escapeHtml,
  oneLine,
  type SubmissionEmailData,
} from '@/lib/email/templates'
import { captureMode } from '@/lib/email/send'
import { windowStart } from '@/lib/rate-limit'

const valid = {
  name: 'Amina Khan',
  organisation: 'Khan Builders',
  email: 'amina@example.com',
  phone: '+92 300 1234567',
  business: 'energy',
  type: 'project',
  message: 'We need a 200 kW rooftop solar system.',
  consent: true,
  website: '',
}

describe('contact schema', () => {
  it('accepts a complete message and trims it', () => {
    const parsed = contactSchema.safeParse({ ...valid, name: '  Amina Khan  ' })
    expect(parsed.success).toBe(true)
    if (parsed.success) expect(parsed.data.name).toBe('Amina Khan')
  })

  it.each([
    ['name too short', { name: 'A' }, 'name'],
    ['name too long', { name: 'x'.repeat(101) }, 'name'],
    ['organisation too long', { organisation: 'x'.repeat(151) }, 'organisation'],
    ['email not an address', { email: 'not-an-email' }, 'email'],
    ['email too long', { email: `${'a'.repeat(250)}@example.com` }, 'email'],
    ['phone with letters', { phone: 'call me' }, 'phone'],
    ['message too short', { message: 'hey' }, 'message'],
    ['message too long', { message: 'x'.repeat(5001) }, 'message'],
    ['business off the list', { business: 'bank' }, 'business'],
    ['type off the list', { type: 'spam' }, 'type'],
    ['consent missing', { consent: false }, 'consent'],
    ['honeypot filled', { website: 'http://spam.example' }, 'website'],
  ])('rejects %s', (_label, change, field) => {
    const parsed = contactSchema.safeParse({ ...valid, ...change })
    expect(parsed.success).toBe(false)
    if (!parsed.success) expect(parsed.error.issues.map((i) => i.path[0])).toContain(field)
  })

  it('allows an empty phone and organisation', () => {
    expect(contactSchema.safeParse({ ...valid, phone: '', organisation: '' }).success).toBe(true)
  })

  it.each([
    ['name', { name: 'Eve\r\nBcc: boss@example.com' }],
    ['name (LF only)', { name: 'Eve\nBcc: x@example.com' }],
    ['organisation', { organisation: 'Acme\r\nSubject: hi' }],
    ['email', { email: 'a@example.com\r\nBcc: x@example.com' }],
    ['phone', { phone: '123\r\n456' }],
  ])('rejects header injection in %s', (_label, change) => {
    expect(contactSchema.safeParse({ ...valid, ...change }).success).toBe(false)
  })
})

describe('prefill from the address', () => {
  it('takes valid values', () => {
    expect(sanitisePrefill({ business: 'mep', type: 'supply', message: 'Hello' })).toEqual({
      business: 'mep',
      type: 'supply',
      message: 'Hello',
      estimate: '',
    })
  })
  it('falls back for unknown values and picks hotel for Florid', () => {
    expect(sanitisePrefill({ business: 'nope', type: 'nope' })).toMatchObject({
      business: 'unsure',
      type: 'project',
    })
    expect(sanitisePrefill({ business: 'hospitality' })).toMatchObject({ type: 'hotel' })
  })
  it('keeps markup as plain text, drops control characters and cuts the length', () => {
    const out = sanitisePrefill({
      message: '<img src=x onerror=alert(1)>\u0000\u0007' + 'a'.repeat(6000),
    })
    expect(out.message.startsWith('<img src=x onerror=alert(1)>')).toBe(true)
    expect(out.message).not.toMatch(/[\u0000-\u0008]/)
    expect(out.message.length).toBe(5000)
  })
  it('turns the solar estimator numbers into a line, and refuses anything else', () => {
    const ok = sanitisePrefill({
      business: 'energy',
      'estimate-kw': '12',
      'estimate-kwh': '1500',
      'estimate-cover': '85',
    })
    expect(ok.estimate).toBe(
      'Solar estimate: about 12 kW of panels for 1500 kWh a month, covering about 85% of use.',
    )
    expect(
      sanitisePrefill({ 'estimate-kw': '<b>1</b>', 'estimate-kwh': '2', 'estimate-cover': '3' })
        .estimate,
    ).toBe('')
    expect(sanitisePrefill({ 'estimate-kw': '12' }).estimate).toBe('')
  })
  it('uses the first of repeated parameters', () => {
    expect(sanitisePrefill({ business: ['energy', 'mep'] }).business).toBe('energy')
  })
})

describe('form token', () => {
  const secret = 'a-secret-of-some-length-0123456789'
  const t0 = 1_700_000_000_000
  it('is accepted after the minimum age', () => {
    const token = issueFormToken(secret, 'contact', t0)
    expect(checkFormToken(secret, 'contact', token, t0 + 5_000)).toBe('ok')
  })
  it('refuses too fast, expired, missing, altered and for another form', () => {
    const token = issueFormToken(secret, 'contact', t0)
    expect(checkFormToken(secret, 'contact', token, t0 + 500)).toBe('too-fast')
    expect(checkFormToken(secret, 'contact', token, t0 + FORM_TOKEN_MAX_AGE_MS + 1)).toBe('expired')
    expect(checkFormToken(secret, 'contact', '', t0 + 5_000)).toBe('missing')
    expect(checkFormToken(secret, 'contact', `${t0}.AAAA`, t0 + 5_000)).toBe('invalid')
    expect(checkFormToken(secret, 'hotel', token, t0 + 5_000)).toBe('invalid')
    expect(checkFormToken('another-secret-0123456789', 'contact', token, t0 + 5_000)).toBe(
      'invalid',
    )
  })
})

describe('guards', () => {
  it('hashes without keeping the original and ignores case', () => {
    const a = hashWithSalt('salt', 'A@Example.com')
    expect(a).toBe(hashWithSalt('salt', 'a@example.com'))
    expect(a).not.toContain('example')
    expect(a).not.toBe(hashWithSalt('other', 'a@example.com'))
  })
  it('makes readable references', () => {
    expect(makeReference()).toMatch(/^CEMS-[A-HJKMNP-Z2-9]{6}$/)
  })
  it('reads the first forwarded address', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.9, 10.0.0.1' })
    expect(clientIp(headers)).toBe('203.0.113.9')
    expect(clientIp(new Headers())).toBe('unknown')
  })
  it('aligns windows', () => {
    expect(windowStart(1_000_000_000, 600)).toBe(999_600)
  })
})

describe('inbox routing', () => {
  const base = { mainEmail: 'connect@example.org', hotelEmail: 'hotel@example.org' }
  it('uses the business inbox, then the hotel inbox for Florid, then the shared inbox', () => {
    expect(resolveInbox({ ...base, business: 'energy', businessEmail: 'energy@example.org' })).toBe(
      'energy@example.org',
    )
    expect(resolveInbox({ ...base, business: 'energy', businessEmail: null })).toBe(
      'connect@example.org',
    )
    expect(resolveInbox({ ...base, business: 'hospitality', businessEmail: '' })).toBe(
      'hotel@example.org',
    )
    expect(resolveInbox({ ...base, business: 'unsure', businessEmail: 'x@example.org' })).toBe(
      'connect@example.org',
    )
  })
})

describe('emails', () => {
  const data: SubmissionEmailData = {
    reference: 'CEMS-ABC234',
    name: '<script>alert(1)</script> Amina',
    organisation: 'A & B "Ltd"',
    email: 'amina@example.com',
    phone: '',
    business: 'CEMS Energy',
    type: 'New project',
    message: 'Line one\n<img src=x onerror=alert(1)>',
    submittedAt: '2026-12-20T10:00:00.000Z',
  }
  it('escapes everything the visitor typed in the HTML body', () => {
    const mail = buildNotification(data, { subject: 'New enquiry' })
    expect(mail.html).not.toContain('<script>')
    expect(mail.html).not.toContain('<img')
    expect(mail.html).toContain('&lt;script&gt;')
    expect(mail.html).toContain('A &amp; B &quot;Ltd&quot;')
  })
  it('lists every field in text and leaves empty ones out', () => {
    const mail = buildNotification(data, { subject: 'New enquiry' })
    for (const needle of [
      'CEMS-ABC234',
      'amina@example.com',
      'CEMS Energy',
      'New project',
      'Line one',
    ])
      expect(mail.text).toContain(needle)
    expect(mail.text).not.toContain('Phone:')
  })
  it('keeps the subject on one line', () => {
    const mail = buildNotification(data, { subject: 'Hi\r\nBcc: x@example.com' })
    expect(mail.subject).not.toMatch(/[\r\n]/)
    expect(oneLine('a\r\nb')).toBe('a b')
  })
  it('auto-reply carries the message, business and wording, escaped', () => {
    const mail = buildAutoReply(data, {
      businessName: 'CEMS Energy',
      wording: 'We reply within <2 working days>.',
      siteName: 'CEMS',
    })
    expect(mail.text).toContain('Line one')
    expect(mail.text).toContain('CEMS Energy')
    expect(mail.html).toContain('&lt;2 working days&gt;')
    expect(mail.html).not.toContain('<img')
  })
  it('escapes the five characters', () => {
    expect(escapeHtml(`<>&"'`)).toBe('&lt;&gt;&amp;&quot;&#39;')
  })
})

describe('email capture mode', () => {
  it('is off by default and refused on production', () => {
    expect(captureMode({})).toBe('off')
    expect(captureMode({ EMAIL_CAPTURE: '1' })).toBe('ok')
    expect(captureMode({ EMAIL_CAPTURE: 'fail' })).toBe('fail')
    expect(() => captureMode({ EMAIL_CAPTURE: '1', VERCEL_ENV: 'production' })).toThrow()
  })
})

describe('csv export', () => {
  it('quotes, doubles quotes and defuses spreadsheet formulas', async () => {
    const { csvCell, enquiryCsvRow } = await import('@/lib/enquiry/csv')
    expect(csvCell('a "b", c')).toBe('"a ""b"", c"')
    for (const risky of ['=HYPERLINK("x")', '+1', '-1', '@SUM(A1)', '\tcmd'])
      expect(csvCell(risky).startsWith(`"'`)).toBe(true)
    expect(csvCell(null)).toBe('""')
    const row = enquiryCsvRow({
      reference: 'CEMS-ABC234',
      createdAt: '2026-12-20T10:00:00.000Z',
      name: '=cmd|calc',
      email: 'a@example.com',
      business: 'energy',
      type: 'project',
      status: 'new',
      message: 'line one\nline two',
    })
    expect(row).toContain(`"'=cmd|calc"`)
    expect(row).toContain('"line one\nline two"')
  })
})
