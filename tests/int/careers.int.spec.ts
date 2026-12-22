import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { lexicalFromParagraphs } from '../../scripts/lib/migrate/richtext'
import {
  MAX_CV_BYTES,
  cvProblem,
  isCvKey,
  looksLikePdf,
  newCvKey,
  safeFilename,
  signCvKey,
  verifyCvKey,
} from '@/lib/careers/cv'
import { processApplication, type ApplicationDeps } from '@/lib/careers/pipeline'
import { applicationSchema } from '@/lib/careers/schema'
import type { CvStorage } from '@/lib/careers/storage'
import { buildApplicationNotification } from '@/lib/email/templates'
import { issueFormToken } from '@/lib/enquiry/guards'
import type { RawForm } from '@/lib/enquiry/pipeline'

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34])
const SECRET = 'int-test-form-secret-0123456789abcdef'

describe('CV rules', () => {
  it('knows a PDF by its first bytes, not its name', () => {
    expect(looksLikePdf(PDF)).toBe(true)
    expect(looksLikePdf(new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03]))).toBe(false)
    expect(looksLikePdf(new Uint8Array([]))).toBe(false)
  })

  it('refuses empty, oversized, wrong-type and fake files', () => {
    const ok = { size: 1000, mimeType: 'application/pdf', head: PDF }
    expect(cvProblem(ok)).toBeNull()
    expect(cvProblem({ ...ok, size: 0 })).toMatch(/empty/)
    expect(cvProblem({ ...ok, size: MAX_CV_BYTES + 1 })).toMatch(/5 MB/)
    expect(cvProblem({ ...ok, size: MAX_CV_BYTES })).toBeNull()
    expect(cvProblem({ ...ok, mimeType: 'image/png' })).toMatch(/PDF/)
    expect(cvProblem({ ...ok, mimeType: undefined })).toMatch(/PDF/)
    expect(cvProblem({ ...ok, head: new Uint8Array([0x4d, 0x5a, 0, 0, 0]) })).toMatch(
      /does not look/,
    )
    expect(cvProblem({ ...ok, mimeType: 'application/pdf; charset=binary' })).toBeNull()
  })

  it('only accepts keys the server made, and signed ones', () => {
    const key = newCvKey()
    expect(isCvKey(key)).toBe(true)
    expect(isCvKey('cv/../../etc/passwd')).toBe(false)
    expect(isCvKey('other/abc.pdf')).toBe(false)
    const token = signCvKey(SECRET, key)
    expect(verifyCvKey(SECRET, key, token)).toBe(true)
    expect(verifyCvKey(SECRET, key, 'forged')).toBe(false)
    expect(verifyCvKey(SECRET, newCvKey(), token)).toBe(false)
    expect(verifyCvKey('another-secret', key, token)).toBe(false)
    expect(verifyCvKey(SECRET, key, null)).toBe(false)
  })

  it('cleans a file name', () => {
    expect(safeFilename('C:\\Users\\a\\My CV.pdf')).toBe('My CV.pdf')
    expect(safeFilename('../../x<script>.pdf')).toBe('xscript.pdf')
    expect(safeFilename('')).toBe('cv.pdf')
  })
})

describe('application form rules', () => {
  const good = { name: 'Amina Khan', email: 'a@b.com', job: 'general', consent: true }
  it('accepts the minimum', () => {
    expect(applicationSchema.safeParse(good).success).toBe(true)
  })
  it('refuses header injection, bad email, bad job, missing consent and a filled honeypot', () => {
    for (const bad of [
      { ...good, name: 'Eve\r\nBcc: x@y.com' },
      { ...good, email: 'nope' },
      { ...good, job: '12; DROP' },
      { ...good, consent: false },
      { ...good, website: 'http://spam.example' },
      { ...good, phone: 'abc' },
      { ...good, message: 'x'.repeat(5001) },
    ])
      expect(applicationSchema.safeParse(bad).success).toBe(false)
  })
})

describe('application email', () => {
  it('has no attachment and links to the admin; applicant text is escaped', () => {
    const mail = buildApplicationNotification(
      {
        reference: 'CEMS-JOB-1',
        name: '<b>Eve</b>',
        email: 'e@x.com',
        phone: '',
        jobTitle: 'Engineer',
        coverNote: '<script>alert(1)</script>',
        cvName: 'cv.pdf',
        submittedAt: '2026-01-01',
      },
      { adminUrl: 'https://cems.example/admin/collections/applications/1' },
    )
    expect(mail).not.toHaveProperty('attachments')
    expect(mail.html).not.toContain('<script>')
    expect(mail.html).not.toContain('<b>Eve</b>')
    expect(mail.text).toContain('/admin/collections/applications/1')
    expect(mail.subject).not.toMatch(/[\r\n]/)
  })
})

// ---- the pipeline, against a real database and an in-memory CV store ----

const stamp = Date.now()
let payload: Payload
const created: (number | string)[] = []
const createdJobs: (number | string)[] = []
const after: (() => Promise<void>)[] = []
let counter = 0

function memoryStorage() {
  const files = new Map<string, { bytes: Uint8Array; mime: string }>()
  const storage: CvStorage = {
    presignUpload: async (key) => `https://storage.test/${key}`,
    inspect: async (key) => {
      const f = files.get(key)
      return f ? { size: f.bytes.byteLength, mimeType: f.mime, head: f.bytes.slice(0, 8) } : null
    },
    put: async (key, body) => void files.set(key, { bytes: body, mime: 'application/pdf' }),
    remove: async (key) => void files.delete(key),
    presignDownload: async (key) => `https://storage.test/${key}?signed`,
    listOlderThan: async () => [],
  }
  return { files, storage }
}

function deps(storage: CvStorage, over: Partial<ApplicationDeps> = {}): ApplicationDeps {
  return {
    payload,
    ip: `198.51.100.${(stamp % 200) + 1}`,
    userAgent: 'vitest',
    salt: 'int-test-salt',
    formSecret: SECRET,
    turnstileSecret: 'x',
    verify: async () => ({ success: true, errorCodes: [] }),
    // The shared limiter is covered by the enquiry tests; here every send is within limits.
    limit: async () => ({ allowed: true, count: 1, retryAfterSeconds: 0 }),
    afterResponse: (task) => after.push(task),
    queueRetry: async () => 1,
    deliver: async () => undefined,
    storage,
    ...over,
  }
}

/** A file as the server sees one (jsdom's File has no arrayBuffer, so this is a plain stand-in). */
const fileLike = (name: string, type: string, body: Uint8Array) =>
  ({
    name,
    type,
    size: body.byteLength,
    arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength),
  }) as unknown as File

const pdfFile = (name = 'cv.pdf', size = 2000, bytes = PDF) => {
  const body = new Uint8Array(size)
  body.set(bytes)
  return fileLike(name, 'application/pdf', body)
}

function form(over: RawForm = {}): RawForm {
  counter += 1
  return {
    js: '',
    formToken: issueFormToken(SECRET, 'careers', Date.now() - 10_000),
    name: 'Amina Khan',
    email: `apply-${stamp}-${counter}@pipeline-test.example`,
    phone: '',
    job: 'general',
    message: 'I would like to join.',
    consent: 'on',
    website: '',
    cv: pdfFile(),
    ...over,
  }
}

async function track(state: { status: string; reference?: string }) {
  if (state.status !== 'success') return null
  const found = await payload.find({
    collection: 'applications',
    where: { reference: { equals: state.reference } },
    limit: 1,
    overrideAccess: true,
  })
  if (found.docs[0]) created.push(found.docs[0].id)
  return found.docs[0] ?? null
}

describe('application pipeline', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  afterAll(async () => {
    for (const id of created)
      await payload
        .delete({ collection: 'applications', id, overrideAccess: true })
        .catch(() => undefined)
    for (const id of createdJobs)
      await payload.delete({ collection: 'jobs', id, overrideAccess: true }).catch(() => undefined)
  })

  it('saves a valid application with the CV kept privately, a reference and consent', async () => {
    const { files, storage } = memoryStorage()
    const state = await processApplication(deps(storage, { ip: '203.0.113.9' }), form())
    expect(state.status).toBe('success')
    const doc = await track(state as never)
    expect(doc?.reference).toMatch(/^CEMS-JOB-/)
    expect(doc?.jobTitle).toBe('General application')
    expect(doc?.consent.given).toBe(true)
    expect(doc?.cv?.storageKey).toMatch(/^cv\//)
    expect(files.has(doc?.cv?.storageKey ?? '')).toBe(true)
    expect(JSON.stringify(doc)).not.toContain('203.0.113.9')
    expect(doc?.cv?.storageKey).not.toMatch(/^https?:/)
    expect(after.length).toBeGreaterThan(0)
  })

  it('rejects a non-PDF, a PDF-named executable, an empty file and one over 5 MB', async () => {
    const { storage, files } = memoryStorage()
    const exe = fileLike(
      'cv.pdf',
      'application/pdf',
      new Uint8Array([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0, 1, 2, 3]),
    )
    const png = fileLike('cv.png', 'image/png', PDF)
    const empty = fileLike('cv.pdf', 'application/pdf', new Uint8Array())
    const big = pdfFile('big.pdf', MAX_CV_BYTES + 1)
    for (const cv of [exe, png, empty, big]) {
      const state = await processApplication(deps(storage), form({ cv }))
      expect(state).toEqual({ status: 'invalid', fields: ['cv'] })
    }
    expect(files.size).toBe(0)
    const missing = await processApplication(deps(storage), form({ cv: undefined }))
    expect(missing).toEqual({ status: 'invalid', fields: ['cv'] })
  })

  it('takes a CV uploaded by the browser only with a valid signed key, and checks what is stored', async () => {
    const { storage, files } = memoryStorage()
    const key = newCvKey()
    files.set(key, { bytes: PDF, mime: 'application/pdf' })
    const withKey = (cvKey: string, cvToken: string) =>
      form({
        js: '1',
        'cf-turnstile-response': 't',
        cv: undefined,
        cvKey,
        cvToken,
        cvName: 'Mine.pdf',
      })

    const forged = await processApplication(deps(storage), withKey(key, 'forged'))
    expect(forged).toEqual({ status: 'invalid', fields: ['cv'] })

    const ok = await processApplication(deps(storage), withKey(key, signCvKey(SECRET, key)))
    expect(ok.status).toBe('success')
    const doc = await track(ok as never)
    expect(doc?.cv?.filename).toBe('Mine.pdf')

    // A signed key whose stored file is not a PDF is refused and the file removed.
    const bad = newCvKey()
    files.set(bad, {
      bytes: new Uint8Array([0x4d, 0x5a, 0, 0, 0, 0, 0, 0]),
      mime: 'application/pdf',
    })
    const refused = await processApplication(deps(storage), withKey(bad, signCvKey(SECRET, bad)))
    expect(refused).toEqual({ status: 'invalid', fields: ['cv'] })
    expect(files.has(bad)).toBe(false)
  })

  it('turns away a missing Turnstile token and a missing form token', async () => {
    const { storage } = memoryStorage()
    const noToken = await processApplication(
      deps(storage, { verify: async () => ({ success: false, errorCodes: ['x'] }) }),
      form({ js: '1', 'cf-turnstile-response': '' }),
    )
    expect(noToken.status).toBe('verification')
    const noForm = await processApplication(deps(storage), form({ formToken: '' }))
    expect(noForm.status).toBe('verification')
  })

  it('fills the honeypot: looks like success, stores nothing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const { storage, files } = memoryStorage()
    const email = `bot-${stamp}@pipeline-test.example`
    const state = await processApplication(
      deps(storage),
      form({ email, website: 'http://x.example' }),
    )
    expect(state.status).toBe('success')
    const found = await payload.find({
      collection: 'applications',
      where: { email: { equals: email } },
      overrideAccess: true,
    })
    expect(found.totalDocs).toBe(0)
    expect(files.size).toBe(0)
    warn.mockRestore()
  })

  it('accepts an open job, refuses a closed, switched-off or unknown one', async () => {
    const { storage } = memoryStorage()
    const make = async (title: string, open: boolean, closes: string | null) => {
      const doc = await payload.create({
        collection: 'jobs',
        data: {
          title: `${title} ${stamp}`,
          location: 'Peshawar',
          type: 'full-time',
          open,
          closes,
          description: lexicalFromParagraphs(['Role description for the test.']),
          _status: 'published',
        } as never,
        overrideAccess: true,
      })
      createdJobs.push(doc.id)
      return doc.id
    }
    const openId = await make('Open', true, new Date(Date.now() + 5 * 86_400_000).toISOString())
    const closedId = await make('Closed', true, new Date(Date.now() - 2 * 86_400_000).toISOString())
    const offId = await make('Off', false, null)

    const ok = await processApplication(deps(storage), form({ job: String(openId) }))
    expect(ok.status).toBe('success')
    const doc = await track(ok as never)
    expect(doc?.jobTitle).toContain('Open')
    expect(typeof doc?.job === 'number' ? doc.job : (doc?.job as { id: number })?.id).toBe(openId)

    for (const id of [closedId, offId, 999999999]) {
      expect(await processApplication(deps(storage), form({ job: String(id) }))).toEqual({
        status: 'invalid',
        fields: ['job'],
      })
    }
  })

  it('answers a double click with the same reference', async () => {
    const { storage } = memoryStorage()
    const raw = form()
    const first = await processApplication(deps(storage), raw)
    await track(first as never)
    const second = await processApplication(deps(storage), { ...raw, cv: pdfFile() })
    expect(second).toEqual(first)
  })

  it('gives the public no read of applications', async () => {
    await expect(
      payload.find({ collection: 'applications', overrideAccess: false, limit: 1 }),
    ).rejects.toThrow()
  })
})
