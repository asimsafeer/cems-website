import config from '@payload-config'
import { createLocalReq, getPayload, initTransaction, killTransaction } from 'payload'
import { describe, expect, it } from 'vitest'

import { collectRelations, scanContent } from '../../scripts/lib/verify'
import { lexicalFromParagraphs } from '../../scripts/lib/migrate/richtext'

describe('relationship walker', () => {
  const fields = [
    { type: 'relationship', name: 'head', relationTo: 'people' },
    { type: 'relationship', name: 'team', relationTo: 'people', hasMany: true },
    { type: 'upload', name: 'logo', relationTo: 'media' },
    { type: 'relationship', name: 'either', relationTo: ['people', 'units'] },
    {
      type: 'group',
      name: 'hero',
      fields: [
        {
          type: 'array',
          name: 'photos',
          fields: [{ type: 'upload', name: 'photo', relationTo: 'media' }],
        },
      ],
    },
    { type: 'row', fields: [{ type: 'relationship', name: 'project', relationTo: 'projects' }] },
  ] as never

  it('finds single, many, polymorphic, nested and row-level references with their paths', () => {
    const refs = collectRelations(fields, {
      head: 1,
      team: [2, { id: 3, name: 'populated' }],
      logo: 9,
      either: { relationTo: 'units', value: 4 },
      hero: { photos: [{ photo: 10 }, { photo: 11 }] },
      project: 7,
    })
    expect(refs).toEqual([
      { to: 'people', id: 1, path: 'head' },
      { to: 'people', id: 2, path: 'team' },
      { to: 'people', id: 3, path: 'team' },
      { to: 'media', id: 9, path: 'logo' },
      { to: 'units', id: 4, path: 'either' },
      { to: 'media', id: 10, path: 'hero.photos.0.photo' },
      { to: 'media', id: 11, path: 'hero.photos.1.photo' },
      { to: 'projects', id: 7, path: 'project' },
    ])
  })

  it('ignores empty values', () => {
    expect(collectRelations(fields, { head: null, team: [], hero: {} })).toEqual([])
  })
})

describe('content rule scan over stored records', () => {
  it('flags a contract value, a personal email and a partner on BRT work, and nothing in clean text', async () => {
    const payload = await getPayload({ config })
    const req = await createLocalReq({}, payload)
    await initTransaction(req)
    try {
      const make = (question: string, answer: string) =>
        payload.create({
          collection: 'faqs',
          data: { question, answer: lexicalFromParagraphs([answer]) as never, page: 'contact' },
          overrideAccess: true,
          context: { disableRevalidate: true },
          req,
        })
      await make('Verify fixture clean', 'We design solar systems for hospitals.')
      await make('Verify fixture money', 'The contract was worth PKR 12,000,000.')
      await make('Verify fixture email', 'Write to someone@gmail.com for details.')
      await make(
        'Verify fixture BRT',
        'We operate the Peshawar BRT in a joint venture with a partner.',
      )
      const { findings } = await scanContent(payload, req)
      const mine = findings.filter((f) => f.where.startsWith('faqs/Verify fixture'))
      expect(mine.map((f) => `${f.where}|${f.violation.rule}`).sort()).toEqual([
        'faqs/Verify fixture BRT|wrong-brt',
        'faqs/Verify fixture email|personal-email',
        'faqs/Verify fixture money|currency',
      ])
    } finally {
      await killTransaction(req)
    }
  }, 120_000)
})
