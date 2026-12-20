import type { Payload } from 'payload'

import { verifyTurnstile, type TurnstileResult } from '@/lib/turnstile'
import { LIMITS, hit, type Limit, type LimitResult } from '@/lib/rate-limit'

import { CONSENT_TEXT } from './options'
import { checkFormToken, hashWithSalt, makeReference, messageFingerprint } from './guards'
import { contactSchema, fieldProblems } from './schema'

/** What the form shows after a send. */
export type SubmitState =
  | { status: 'idle' }
  | { status: 'success'; reference: string }
  | { status: 'invalid'; fields: string[] }
  | { status: 'rate-limited'; retryAfterSeconds: number }
  | { status: 'verification' }
  | { status: 'error' }

export type PipelineDeps = {
  payload: Payload
  ip: string
  userAgent: string
  salt: string
  formSecret: string
  turnstileSecret: string
  verify?: (args: {
    token: string | null
    secret: string
    remoteIp?: string
  }) => Promise<TurnstileResult>
  limit?: (payload: Payload, limit: Limit, subject: string) => Promise<LimitResult>
  now?: () => number
  /** Runs after the response is sent (Next's `after`). */
  afterResponse: (task: () => Promise<void>) => void
  /** Sends the emails now. A failure is left to the queued retry. `jobId` is the queued retry, if there is one. */
  deliver: (
    id: number | string,
    jobId: number | string | null,
    collection?: 'enquiries' | 'applications',
  ) => Promise<void>
  /** Puts the retry job on the queue and returns its id. */
  queueRetry: (
    id: number | string,
    collection?: 'enquiries' | 'applications',
  ) => Promise<number | string>
}

/** The raw values of a posted form. Anything missing is an empty string. */
export type RawForm = Record<string, FormDataEntryValue | null | undefined>

const text = (value: FormDataEntryValue | null | undefined): string =>
  typeof value === 'string' ? value : ''

export const TOKEN_FORM_CONTACT = 'contact'

/** The checks every form shares: honeypot, form token or Turnstile, rate limits. Returns a state to stop with, or null. */
export async function gate(
  deps: PipelineDeps,
  raw: RawForm,
  form: string,
  email: string,
): Promise<SubmitState | null> {
  const verify = deps.verify ?? ((args) => verifyTurnstile(args))
  const limiter = deps.limit ?? hit
  const withJs = text(raw.js) === '1'

  if (withJs) {
    const token = text(raw['cf-turnstile-response'])
    const result = await verify({
      token: token || null,
      secret: deps.turnstileSecret,
      remoteIp: deps.ip === 'unknown' ? undefined : deps.ip,
    })
    if (!result.success) {
      console.warn('enquiry rejected: turnstile', result.errorCodes.join(','))
      return { status: 'verification' }
    }
  } else {
    // No script, so no Turnstile widget: the server-signed form token stands in, with a tighter limit.
    const token = checkFormToken(
      deps.formSecret,
      form,
      text(raw.formToken),
      deps.now?.() ?? Date.now(),
    )
    if (token !== 'ok') return { status: 'verification' }
  }

  const ipHash = hashWithSalt(deps.salt, deps.ip)
  const emailHash = hashWithSalt(deps.salt, email)
  const ipResult = await limiter(deps.payload, withJs ? LIMITS.ip : LIMITS.ipNoScript, ipHash)
  if (!ipResult.allowed)
    return { status: 'rate-limited', retryAfterSeconds: ipResult.retryAfterSeconds }
  const emailResult = await limiter(deps.payload, LIMITS.email, emailHash)
  if (!emailResult.allowed)
    return { status: 'rate-limited', retryAfterSeconds: emailResult.retryAfterSeconds }
  return null
}

async function createWithReference(
  payload: Payload,
  data: Record<string, unknown>,
): Promise<{ id: number | string; reference: string }> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = makeReference()
    try {
      const doc = await payload.create({
        collection: 'enquiries',
        data: { ...data, reference } as never,
        overrideAccess: true,
        context: { disableRevalidate: true },
      })
      return { id: doc.id, reference }
    } catch (error) {
      // Only a clash on the unique reference is worth another try.
      if (!/unique|duplicate|reference/i.test(error instanceof Error ? error.message : ''))
        throw error
    }
  }
  throw new Error('Could not allocate a reference number')
}

/** An enquiry with the same sender and message in the last minute is a double click: answer with its reference. */
export async function findRecentDuplicate(
  payload: Payload,
  fingerprint: string,
  now: number,
): Promise<string | null> {
  const found = await payload.find({
    collection: 'enquiries',
    where: {
      and: [
        { fingerprint: { equals: fingerprint } },
        { createdAt: { greater_than: new Date(now - 60_000).toISOString() } },
      ],
    },
    limit: 1,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  return found.docs[0]?.reference ?? null
}

/** Saves the enquiry, queues the retry job and starts the first delivery after the response. */
export async function saveAndDeliver(
  deps: PipelineDeps,
  data: Record<string, unknown> & { email: string; message: string },
  /** What makes two sends the same one; defaults to the message. */
  fingerprintText?: string,
): Promise<SubmitState> {
  const now = deps.now?.() ?? Date.now()
  const { id, reference } = await createWithReference(deps.payload, {
    ...data,
    fingerprint: messageFingerprint(data.email, fingerprintText ?? data.message),
    consent: { given: true, text: CONSENT_TEXT, at: new Date(now).toISOString() },
    notification: { status: 'pending' },
    autoReply: { status: 'pending' },
    source: {
      ipHash: hashWithSalt(deps.salt, deps.ip),
      userAgent: deps.userAgent.slice(0, 300),
      page: typeof data.page === 'string' ? data.page : undefined,
    },
  })
  // The record is saved. From here on the visitor sees success whatever happens to the emails.
  let jobId: number | string | null = null
  try {
    jobId = await deps.queueRetry(id)
  } catch (error) {
    console.error('Could not queue the delivery retry', error instanceof Error ? error.message : '')
  }
  deps.afterResponse(async () => {
    try {
      await deps.deliver(id, jobId)
    } catch (error) {
      console.error('First delivery attempt failed', error instanceof Error ? error.message : '')
    }
  })
  return { status: 'success', reference }
}

/** Contact form: validate, check, save, deliver. */
export async function processContact(deps: PipelineDeps, raw: RawForm): Promise<SubmitState> {
  const now = deps.now?.() ?? Date.now()

  // A filled honeypot: look like a success, store nothing, log without personal data.
  if (text(raw.website).trim() !== '') {
    console.warn('enquiry rejected: honeypot filled')
    return { status: 'success', reference: makeReference() }
  }

  const parsed = contactSchema.safeParse({
    name: text(raw.name),
    organisation: text(raw.organisation),
    email: text(raw.email),
    phone: text(raw.phone),
    business: text(raw.business),
    type: text(raw.type),
    message: text(raw.message),
    consent: text(raw.consent) === 'on' || text(raw.consent) === 'true',
    website: '',
  })
  if (!parsed.success) {
    return { status: 'invalid', fields: Object.keys(fieldProblems(parsed.error)) }
  }
  const input = parsed.data

  const duplicate = await findRecentDuplicate(
    deps.payload,
    messageFingerprint(input.email, input.message),
    now,
  )
  if (duplicate) return { status: 'success', reference: duplicate }

  const blocked = await gate(deps, raw, TOKEN_FORM_CONTACT, input.email)
  if (blocked) return blocked

  try {
    return await saveAndDeliver(deps, {
      name: input.name,
      organisation: input.organisation || undefined,
      email: input.email,
      phone: input.phone || undefined,
      business: input.business,
      type: input.type,
      message: input.message,
      page: text(raw.page).slice(0, 200) || undefined,
      estimate: text(raw.estimate).slice(0, 2000) || undefined,
    })
  } catch (error) {
    console.error('Could not save an enquiry', error instanceof Error ? error.message : '')
    return { status: 'error' }
  }
}
