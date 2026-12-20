import { createHash, createHmac, randomInt, timingSafeEqual } from 'node:crypto'

/**
 * Small server-only helpers for the form pipeline. Pure apart from the clock and random source,
 * which are parameters where a test needs to control them.
 */

/** How long after the page was rendered a submit is believed to come from a person. */
export const FORM_TOKEN_MIN_AGE_MS = 3_000
export const FORM_TOKEN_MAX_AGE_MS = 2 * 60 * 60 * 1000

const sign = (secret: string, form: string, issuedAt: number) =>
  createHmac('sha256', secret).update(`${form}.${issuedAt}`).digest('base64url')

/** A token the server puts in the form when it renders it: `<issuedAt>.<signature>`. */
export function issueFormToken(secret: string, form: string, now = Date.now()): string {
  return `${now}.${sign(secret, form, now)}`
}

export type TokenCheck = 'ok' | 'missing' | 'invalid' | 'too-fast' | 'expired'

export function checkFormToken(
  secret: string,
  form: string,
  token: string | null | undefined,
  now = Date.now(),
): TokenCheck {
  if (!token) return 'missing'
  const [issued, signature, ...rest] = token.split('.')
  const issuedAt = Number(issued)
  if (rest.length > 0 || !signature || !Number.isInteger(issuedAt)) return 'invalid'
  const expected = Buffer.from(sign(secret, form, issuedAt))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return 'invalid'
  const age = now - issuedAt
  if (age < FORM_TOKEN_MIN_AGE_MS) return 'too-fast'
  if (age > FORM_TOKEN_MAX_AGE_MS) return 'expired'
  return 'ok'
}

/** One-way hash of an address or email, so counters and records never hold the original. */
export const hashWithSalt = (salt: string, value: string): string =>
  createHash('sha256').update(`${salt}:${value.trim().toLowerCase()}`).digest('hex')

/** The visitor's address as the platform reports it (Vercel sets x-forwarded-for). */
export function clientIp(headers: Pick<Headers, 'get'>): string {
  const forwarded = headers.get('x-forwarded-for')
  const first = forwarded?.split(',')[0]?.trim()
  return first || headers.get('x-real-ip')?.trim() || 'unknown'
}

// No 0, O, 1, I or L: a reference is read out over the phone.
const REFERENCE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

/** For example `CEMS-7K4Q9X`. */
export function makeReference(
  prefix = 'CEMS',
  random: (max: number) => number = randomInt,
): string {
  let body = ''
  for (let i = 0; i < 6; i += 1) body += REFERENCE_ALPHABET[random(REFERENCE_ALPHABET.length)]
  return `${prefix}-${body}`
}

/** Fingerprint of a message, for the double-click guard. */
export const messageFingerprint = (email: string, message: string): string =>
  createHash('sha256').update(`${email.trim().toLowerCase()}\n${message.trim()}`).digest('hex')
