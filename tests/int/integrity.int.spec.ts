import { HeadObjectCommand } from '@aws-sdk/client-s3'
import type { CollectionConfig, Field, PayloadRequest } from 'payload'
import { ValidationError } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { blockDeleteIfReferenced } from '@/hooks/blockDeleteIfReferenced'
import {
  requirePdfUnderLimit,
  requireRedactionToPublish,
  stampRedactionReviewer,
} from '@/hooks/documentHooks'
import { collectMediaRefs, collectionMediaGate, hasMediaFields } from '@/hooks/mediaRightsGate'
import { isWrapped, withCollectionHooks } from '@/hooks/withCommonHooks'
import {
  consentProblem,
  DOCUMENT_MAX_BYTES,
  documentFileProblem,
  flagshipProblem,
  projectBusinessesProblem,
  projectYearProblem,
  redactionProblem,
  svgPathProblem,
} from '@/lib/integrity'
import { verifyUploadedObject } from '@/lib/uploadVerify'

const NOW = new Date('2026-12-15T00:00:00Z')

describe('projects', () => {
  it('year is optional but bounded 2015 to current year + 1', () => {
    expect(projectYearProblem(undefined, NOW)).toBe(true)
    expect(projectYearProblem(null, NOW)).toBe(true)
    expect(projectYearProblem(2015, NOW)).toBe(true)
    expect(projectYearProblem(2027, NOW)).toBe(true)
    expect(projectYearProblem(2014, NOW)).toMatch(/2015 to 2027/)
    expect(projectYearProblem(2028, NOW)).toMatch(/2015 to 2027/)
    expect(projectYearProblem(2020.5, NOW)).toMatch(/whole number/)
  })
  it('needs at least one business', () => {
    expect(projectBusinessesProblem([1])).toBe(true)
    expect(projectBusinessesProblem([])).toMatch(/at least one/)
    expect(projectBusinessesProblem(undefined)).toMatch(/at least one/)
  })
  it('flagship needs a figure or a summary', () => {
    expect(flagshipProblem({ flagship: false })).toBe(true)
    expect(flagshipProblem({ flagship: true })).toMatch(/figure or a scope/)
    expect(flagshipProblem({ flagship: true, figure: { value: '' } })).toMatch(/figure or a scope/)
    expect(flagshipProblem({ flagship: true, figure: { value: '599' } })).toBe(true)
    expect(flagshipProblem({ flagship: true, scope: 'Solar for 76 schools' })).toBe(true)
    expect(
      flagshipProblem({ flagship: true, scope: { root: { children: [{ text: 'Summary' }] } } }),
    ).toBe(true)
    expect(
      flagshipProblem({ flagship: true, scope: { root: { children: [{ text: '  ' }] } } }),
    ).toMatch(/figure or a scope/)
  })
})

describe('districts, people, documents', () => {
  it('validates SVG path data', () => {
    expect(svgPathProblem('m 1272.9,420.5 -3.2,-4.2 L 5,6 z')).toBe(true)
    expect(svgPathProblem('')).toMatch(/required/)
    expect(svgPathProblem('1,2 3,4')).toMatch(/start with M/)
    expect(svgPathProblem('M 1,2 C 3,4 5,6 7,8')).toMatch(/only contain/)
    expect(svgPathProblem('M 1,2 <script>')).toMatch(/only contain/)
  })
  it('requires consent for a photo or a personal quote', () => {
    expect(consentProblem({ consentToPublish: false })).toBe(true)
    expect(consentProblem({ consentToPublish: false, photo: 12 })).toMatch(/Consent/)
    expect(consentProblem({ consentToPublish: false, quote: 'Great hotel' })).toMatch(/Consent/)
    expect(consentProblem({ consentToPublish: true, photo: 12, quote: 'x' })).toBe(true)
  })
  it('refuses to publish an unredacted or unreviewed document', () => {
    expect(redactionProblem({ status: 'draft', redactionChecked: false })).toBe(true)
    expect(redactionProblem({ status: 'published', redactionChecked: false })).toMatch(
      /Redaction checked/,
    )
    expect(redactionProblem({ status: 'published', redactionChecked: true })).toMatch(/reviewer/)
    expect(
      redactionProblem({ status: 'published', redactionChecked: true, redactionCheckedBy: 4 }),
    ).toBe(true)
  })
  it('limits documents to PDFs under 10 MB', () => {
    expect(documentFileProblem({ mimeType: 'application/pdf', filesize: 1024 })).toBe(true)
    expect(documentFileProblem({ mimeType: 'application/pdf', filesize: DOCUMENT_MAX_BYTES })).toBe(
      true,
    )
    expect(
      documentFileProblem({ mimeType: 'application/pdf', filesize: DOCUMENT_MAX_BYTES + 1 }),
    ).toMatch(/10 MB/)
    expect(documentFileProblem({ mimeType: 'image/png', filesize: 10 })).toMatch(/PDF/)
  })
})

const req = (overrides: Record<string, unknown> = {}) =>
  ({
    t: ((key: string) => key) as never,
    user: { id: 7 },
    payload: {},
    ...overrides,
  }) as unknown as PayloadRequest

describe('document hooks', () => {
  const args = (data: object, originalDoc?: object, request = req()) =>
    ({ data, originalDoc, req: request, operation: 'update', collection: {} }) as never

  it('stamps the signed-in user and time when the box is ticked', async () => {
    const out = (await stampRedactionReviewer(
      args({ redactionChecked: true, redactionCheckedBy: 99 }, { redactionChecked: false }),
    )) as Record<string, unknown>
    expect(out.redactionCheckedBy).toBe(7)
    expect(new Date(out.redactionCheckedAt as string).getTime()).toBeGreaterThan(Date.now() - 5000)
  })
  it('keeps the original reviewer when nothing changed and ignores a forged one', async () => {
    const out = (await stampRedactionReviewer(
      args(
        { redactionChecked: true, redactionCheckedBy: 99, redactionCheckedAt: '2000-01-01' },
        {
          redactionChecked: true,
          redactionCheckedBy: 3,
          redactionCheckedAt: '2026-01-02T00:00:00Z',
        },
      ),
    )) as Record<string, unknown>
    expect(out.redactionCheckedBy).toBe(3)
    expect(out.redactionCheckedAt).toBe('2026-01-02T00:00:00Z')
  })
  it('clears reviewer and time when unticked', async () => {
    const out = (await stampRedactionReviewer(
      args({ redactionChecked: false }, { redactionChecked: true, redactionCheckedBy: 3 }),
    )) as Record<string, unknown>
    expect(out).toMatchObject({
      redactionChecked: false,
      redactionCheckedBy: null,
      redactionCheckedAt: null,
    })
  })
  it('blocks publish without a recorded review and allows it with one', async () => {
    expect(() =>
      requireRedactionToPublish(args({ _status: 'published', redactionChecked: false })),
    ).toThrow(ValidationError)
    expect(() =>
      requireRedactionToPublish(
        args({ _status: 'published', redactionChecked: true, redactionCheckedBy: 7 }),
      ),
    ).toThrow(ValidationError) // reviewed, but there is no PDF to publish yet
    expect(() =>
      requireRedactionToPublish(
        args({
          _status: 'published',
          redactionChecked: true,
          redactionCheckedBy: 7,
          filename: 'a.pdf',
        }),
      ),
    ).not.toThrow()
    expect(() =>
      requireRedactionToPublish(args({ _status: 'draft', redactionChecked: false })),
    ).not.toThrow()
  })
  it('judges publish on the merged document, so a status-only update is still gated', () => {
    expect(() =>
      requireRedactionToPublish(args({ _status: 'published' }, { redactionChecked: false })),
    ).toThrow(ValidationError)
  })
  it('rejects non-PDF and oversize uploads, skips updates without a file', () => {
    expect(() =>
      requirePdfUnderLimit(args({ filename: 'a.png', mimeType: 'image/png', filesize: 10 })),
    ).toThrow(ValidationError)
    expect(() =>
      requirePdfUnderLimit(
        args({ filename: 'a.pdf', mimeType: 'application/pdf', filesize: DOCUMENT_MAX_BYTES + 1 }),
      ),
    ).toThrow(ValidationError)
    expect(() =>
      requirePdfUnderLimit(
        args({ filename: 'a.pdf', mimeType: 'application/pdf', filesize: 2048 }),
      ),
    ).not.toThrow()
    expect(() => requirePdfUnderLimit(args({ title: 'Renamed' }))).not.toThrow()
  })
})

describe('media rights gate', () => {
  const fields: Field[] = [
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'title', type: 'text' },
    {
      name: 'hero',
      type: 'group',
      fields: [{ name: 'image', type: 'upload', relationTo: 'media' }],
    },
    {
      name: 'slides',
      type: 'array',
      fields: [
        { name: 'photo', type: 'upload', relationTo: 'media' },
        { name: 'text', type: 'text' },
      ],
    },
    { name: 'photos', type: 'upload', relationTo: 'media', hasMany: true },
    {
      type: 'tabs',
      tabs: [{ name: 'seo', fields: [{ name: 'image', type: 'upload', relationTo: 'media' }] }],
    },
    {
      name: 'layout',
      type: 'blocks',
      blocks: [{ slug: 'figure', fields: [{ name: 'img', type: 'upload', relationTo: 'media' }] }],
    },
  ]

  it('finds every media reference with its field path', () => {
    const refs = collectMediaRefs(fields, {
      cover: 1,
      hero: { image: { id: 2 } },
      slides: [{ photo: 3 }, { photo: null }, { photo: 4 }],
      photos: [5, 6],
      seo: { image: 7 },
      layout: [
        { blockType: 'figure', img: 8 },
        { blockType: 'unknown', img: 9 },
      ],
    })
    expect(refs).toEqual([
      { path: 'cover', id: 1 },
      { path: 'hero.image', id: 2 },
      { path: 'slides.0.photo', id: 3 },
      { path: 'slides.2.photo', id: 4 },
      { path: 'photos', id: 5 },
      { path: 'photos', id: 6 },
      { path: 'seo.image', id: 7 },
      { path: 'layout.0.img', id: 8 },
    ])
  })

  it('knows whether a config references media at all', () => {
    expect(hasMediaFields(fields)).toBe(true)
    expect(hasMediaFields([{ name: 'a', type: 'text' }])).toBe(false)
  })

  const config = (drafts: boolean) =>
    ({
      slug: 'things',
      fields,
      versions: drafts ? { drafts: true } : undefined,
    }) as unknown as CollectionConfig
  const mediaReq = (blockedIds: number[]) =>
    req({
      payload: {
        find: vi.fn().mockResolvedValue({ docs: blockedIds.map((id) => ({ id })) }),
      },
    })
  const run = (
    drafts: boolean,
    data: object,
    originalDoc: object | undefined,
    request: PayloadRequest,
  ) =>
    collectionMediaGate(config(drafts))({
      data,
      originalDoc,
      req: request,
      operation: 'update',
      collection: {},
    } as never)

  it('blocks publishing a document that uses a needs-clearing image and names the field', async () => {
    const request = mediaReq([2])
    const error = await run(
      true,
      { _status: 'published', hero: { image: 2 } },
      undefined,
      request,
    ).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ValidationError)
    expect((error as ValidationError).data.errors).toEqual([
      expect.objectContaining({
        path: 'hero.image',
        message: expect.stringContaining('Needs clearing'),
      }),
    ])
  })
  it('allows the same document as a draft', async () => {
    const request = mediaReq([2])
    await expect(
      run(true, { _status: 'draft', hero: { image: 2 } }, undefined, request),
    ).resolves.toBeDefined()
    expect(request.payload.find).not.toHaveBeenCalled()
  })
  it('merges with the stored document, so publishing without resending images is still checked', async () => {
    const request = mediaReq([1])
    await expect(run(true, { _status: 'published' }, { cover: 1 }, request)).rejects.toBeInstanceOf(
      ValidationError,
    )
  })
  it('checks every save on collections without drafts (they are always public)', async () => {
    const request = mediaReq([3])
    await expect(run(false, { slides: [{ photo: 3 }] }, undefined, request)).rejects.toBeInstanceOf(
      ValidationError,
    )
  })
  it('passes when nothing is blocked', async () => {
    const request = mediaReq([])
    await expect(
      run(true, { _status: 'published', cover: 1 }, undefined, request),
    ).resolves.toBeDefined()
  })
  it('queries only the media actually used', async () => {
    const request = mediaReq([])
    await run(true, { _status: 'published', cover: 1, photos: [1, 2] }, undefined, request)
    const call = (request.payload.find as ReturnType<typeof vi.fn>).mock.calls[0]?.[0] as {
      where: unknown
      collection: string
    }
    expect(call.collection).toBe('media')
    expect(JSON.stringify(call.where)).toContain('[1,2]')
  })
})

describe('withCollectionHooks', () => {
  it('adds the gate only when the config references media, and marks it wrapped', () => {
    const withMedia = withCollectionHooks<CollectionConfig>({
      slug: 'a',
      fields: [{ name: 'i', type: 'upload', relationTo: 'media' }],
    })
    const without = withCollectionHooks<CollectionConfig>({
      slug: 'b',
      fields: [{ name: 't', type: 'text' }],
    })
    expect(withMedia.hooks?.beforeChange).toHaveLength(1)
    expect(without.hooks?.beforeChange).toHaveLength(0)
    expect(isWrapped(withMedia) && isWrapped(without)).toBe(true)
    expect(isWrapped({ custom: {} })).toBe(false)
  })
  it('keeps existing hooks', () => {
    const existing = vi.fn()
    const out = withCollectionHooks<CollectionConfig>({
      slug: 'a',
      fields: [],
      hooks: { beforeChange: [existing] },
    })
    expect(out.hooks?.beforeChange).toEqual([existing])
  })
})

describe('blockDeleteIfReferenced', () => {
  const run = (count: number) =>
    blockDeleteIfReferenced([
      { by: 'locations' as never, field: 'districts', noun: ['location', 'locations'] },
    ])({
      id: 5,
      collection: {},
      req: req({ payload: { count: vi.fn().mockResolvedValue({ totalDocs: count }) } }),
    } as never)

  it('blocks with a count and a fix', async () => {
    await expect(run(1)).rejects.toThrow(/1 location still use this/)
    await expect(run(3)).rejects.toThrow(/3 locations still use this/)
  })
  it('allows deleting an unused document', async () => {
    await expect(run(0)).resolves.toBeUndefined()
  })
})

describe('verifyUploadedObject', () => {
  const client = (result: unknown | Error) => ({
    send: vi.fn().mockImplementation(async (command: unknown) => {
      expect(command).toBeInstanceOf(HeadObjectCommand)
      if (result instanceof Error) throw result
      return result
    }),
  })
  it('accepts a real PDF under the limit', async () => {
    expect(
      await verifyUploadedObject({
        client: client({ ContentType: 'application/pdf', ContentLength: 5000 }),
        bucket: 'b',
        key: 'k.pdf',
      }),
    ).toBe(true)
  })
  it('rejects what R2 actually holds when the browser lied', async () => {
    expect(
      await verifyUploadedObject({
        client: client({ ContentType: 'image/png', ContentLength: 5 }),
        bucket: 'b',
        key: 'k',
      }),
    ).toMatch(/PDF/)
    expect(
      await verifyUploadedObject({
        client: client({ ContentType: 'application/pdf', ContentLength: DOCUMENT_MAX_BYTES + 5 }),
        bucket: 'b',
        key: 'k',
      }),
    ).toMatch(/10 MB/)
  })
  it('reports a missing object', async () => {
    expect(
      await verifyUploadedObject({ client: client(new Error('NotFound')), bucket: 'b', key: 'k' }),
    ).toMatch(/could not be found/)
  })
})
