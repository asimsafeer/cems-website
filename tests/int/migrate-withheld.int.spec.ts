import config from '@payload-config'
import { getPayload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { Migration } from '../../scripts/lib/migrate/context'

/** Published versions leave out anything that uses an image the rights gate refuses (decision 2). */
let m: Migration

describe('rows withheld from the published version', () => {
  beforeAll(async () => {
    const payload = await getPayload({ config })
    m = new Migration(payload, { dryRun: true, draft: false, only: null })
    m.uncleared.add(5)
  })

  it('drops the array rows that use an uncleared image and keeps the others', () => {
    const { data, withheld } = m.withoutUncleared('projects', {
      title: 'Kept',
      photos: [
        { photo: 5, caption: 'blocked' },
        { photo: 9, caption: 'fine' },
        { photo: 5, caption: 'blocked too' },
      ],
    })
    expect(data.photos).toEqual([{ photo: 9, caption: 'fine' }])
    expect(data.title).toBe('Kept')
    expect(withheld).toEqual(['photos.0.photo', 'photos.2.photo'])
  })

  it('clears a single image field and leaves the rest of the record alone', () => {
    const { data } = m.withoutUncleared('case-studies', {
      title: 'Hydropower',
      image: 5,
      intro: 'text',
    })
    // null, not left out: an update that leaves a field out keeps what is stored.
    expect(data).toEqual({ title: 'Hydropower', image: null, intro: 'text' })
  })

  it('finds images inside groups and rows of a business', () => {
    const { data, withheld } = m.withoutUncleared('businesses', {
      kind: 'mep',
      cardImage: 9,
      gallery: [
        { name: 'KKIA', image: 9 },
        { name: 'IKD', image: 5 },
      ],
    })
    expect(data.gallery).toEqual([{ name: 'KKIA', image: 9 }])
    expect(data.cardImage).toBe(9)
    expect(withheld).toEqual(['gallery.1.image'])
  })

  it('returns the data untouched when nothing is refused', () => {
    const clean = new Migration(m.payload, m.flags)
    const input = { title: 'x', photos: [{ photo: 5 }] }
    expect(clean.withoutUncleared('projects', input).data).toBe(input)
  })

  it('does not change what the caller passed in', () => {
    const input = { photos: [{ photo: 5 }, { photo: 9 }] }
    m.withoutUncleared('projects', input)
    expect(input.photos).toHaveLength(2)
  })
})
