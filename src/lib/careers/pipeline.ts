import type { Payload } from 'payload'

import { hashWithSalt, makeReference, messageFingerprint } from '@/lib/enquiry/guards'
import { gate, type PipelineDeps, type RawForm, type SubmitState } from '@/lib/enquiry/pipeline'

import { MAX_CV_BYTES, cvProblem, isCvKey, newCvKey, safeFilename, verifyCvKey } from './cv'
import { APPLICATION_CONSENT_TEXT, GENERAL, applicationSchema } from './schema'
import type { CvStorage } from './storage'

export const TOKEN_FORM_CAREERS = 'careers'

export type ApplicationDeps = PipelineDeps & { storage: CvStorage }

const text = (value: FormDataEntryValue | null | undefined): string =>
  typeof value === 'string' ? value : ''

const isFile = (value: FormDataEntryValue | null | undefined): value is File =>
  typeof value === 'object' && value !== null && typeof (value as File).arrayBuffer === 'function'

type OpenJob = { id: number; title: string }

/** The job an applicant picked, if it is still open. `null` means the choice is not valid. */
export async function findOpenJob(
  payload: Payload,
  jobField: string,
  now: number,
): Promise<OpenJob | 'general' | null> {
  if (jobField === GENERAL) return 'general'
  const found = await payload.find({
    collection: 'jobs',
    where: {
      and: [
        { id: { equals: Number(jobField) } },
        { open: { equals: true } },
        {
          or: [
            { closes: { exists: false } },
            { closes: { greater_than_equal: new Date(now).toISOString() } },
          ],
        },
      ],
    },
    limit: 1,
    depth: 0,
    pagination: false,
    overrideAccess: false,
  })
  const doc = found.docs[0]
  return doc ? { id: doc.id, title: doc.title } : null
}

type StoredCv = { filename: string; mimeType: string; size: number; storageKey: string }

/**
 * Takes the CV from either path and returns where it is kept, or the reason it was refused.
 * With scripts the browser has already uploaded it (a signed key comes back with the form);
 * without scripts the file arrives in the form itself.
 */
export async function acceptCv(
  deps: ApplicationDeps,
  raw: RawForm,
): Promise<{ cv: StoredCv } | { problem: string }> {
  const key = text(raw.cvKey)
  if (key) {
    if (!verifyCvKey(deps.formSecret, key, text(raw.cvToken)))
      return { problem: 'The CV upload expired. Choose the file again.' }
    const found = await deps.storage.inspect(key)
    if (!found) return { problem: 'The CV could not be found. Choose the file again.' }
    const problem = cvProblem(found)
    if (problem) {
      await deps.storage.remove(key).catch(() => undefined)
      return { problem }
    }
    return {
      cv: {
        filename: safeFilename(text(raw.cvName)),
        mimeType: 'application/pdf',
        size: found.size,
        storageKey: key,
      },
    }
  }
  const file = raw.cv
  if (!isFile(file) || file.size === 0) return { problem: 'Please attach your CV as a PDF.' }
  if (file.size > MAX_CV_BYTES) return { problem: 'The file is larger than 5 MB.' }
  const bytes = new Uint8Array(await file.arrayBuffer())
  const problem = cvProblem({
    size: bytes.byteLength,
    mimeType: file.type,
    head: bytes.slice(0, 8),
  })
  if (problem) return { problem }
  const storageKey = newCvKey()
  await deps.storage.put(storageKey, bytes)
  return {
    cv: {
      filename: safeFilename(file.name),
      mimeType: 'application/pdf',
      size: bytes.byteLength,
      storageKey,
    },
  }
}

async function createWithReference(payload: Payload, data: Record<string, unknown>) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = makeReference('CEMS-JOB')
    try {
      const doc = await payload.create({
        collection: 'applications',
        data: { ...data, reference } as never,
        overrideAccess: true,
        context: { disableRevalidate: true },
      })
      return { id: doc.id, reference }
    } catch (error) {
      if (!/unique|duplicate|reference/i.test(error instanceof Error ? error.message : ''))
        throw error
    }
  }
  throw new Error('Could not allocate a reference number')
}

/** An application from the same person for the same role in the last minute is a double click. */
async function findRecentDuplicate(payload: Payload, fingerprint: string, now: number) {
  const found = await payload.find({
    collection: 'applications',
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

/** Careers form: validate, check, keep the CV privately, save, deliver. */
export async function processApplication(
  deps: ApplicationDeps,
  raw: RawForm,
): Promise<SubmitState> {
  const now = deps.now?.() ?? Date.now()

  if (text(raw.website).trim() !== '') {
    console.warn('application rejected: honeypot filled')
    return { status: 'success', reference: makeReference('CEMS-JOB') }
  }

  const parsed = applicationSchema.safeParse({
    name: text(raw.name),
    email: text(raw.email),
    phone: text(raw.phone),
    job: text(raw.job) || GENERAL,
    message: text(raw.message),
    consent: text(raw.consent) === 'on' || text(raw.consent) === 'true',
    website: '',
  })
  if (!parsed.success) {
    return {
      status: 'invalid',
      fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))],
    }
  }
  const input = parsed.data

  const job = await findOpenJob(deps.payload, input.job, now)
  if (!job) return { status: 'invalid', fields: ['job'] }

  const fingerprint = messageFingerprint(
    input.email,
    `${input.job}|${text(raw.cvKey) || text(raw.cvName) || 'cv'}`,
  )
  const duplicate = await findRecentDuplicate(deps.payload, fingerprint, now)
  if (duplicate) return { status: 'success', reference: duplicate }

  const blocked = await gate(deps, raw, TOKEN_FORM_CAREERS, input.email)
  if (blocked) return blocked

  const accepted = await acceptCv(deps, raw)
  if ('problem' in accepted) return { status: 'invalid', fields: ['cv'] }

  try {
    const { id, reference } = await createWithReference(deps.payload, {
      name: input.name,
      email: input.email,
      phone: input.phone || undefined,
      job: job === 'general' ? undefined : job.id,
      jobTitle: job === 'general' ? 'General application' : job.title,
      coverNote: input.message || undefined,
      cv: accepted.cv,
      fingerprint,
      consent: { given: true, at: new Date(now).toISOString() },
      delivery: { state: 'pending', attempts: 0 },
      source: {
        ipHash: hashWithSalt(deps.salt, deps.ip),
        userAgent: deps.userAgent.slice(0, 300),
      },
    })
    let jobId: number | string | null = null
    try {
      jobId = await deps.queueRetry(id, 'applications')
    } catch (error) {
      console.error(
        'Could not queue the delivery retry',
        error instanceof Error ? error.message : '',
      )
    }
    deps.afterResponse(async () => {
      try {
        await deps.deliver(id, jobId, 'applications')
      } catch (error) {
        console.error('First delivery attempt failed', error instanceof Error ? error.message : '')
      }
    })
    return { status: 'success', reference }
  } catch (error) {
    // The file is kept only with a record: remove it if the record could not be saved.
    await deps.storage.remove(accepted.cv.storageKey).catch(() => undefined)
    console.error('Could not save an application', error instanceof Error ? error.message : '')
    return { status: 'error' }
  }
}

export { APPLICATION_CONSENT_TEXT, isCvKey }
