import config from '@payload-config'
import { describe, expect, it } from 'vitest'

import { Media } from '@/collections/Media'

const field = (name: string) => {
  const found = Media.fields.find((f) => 'name' in f && f.name === name)
  if (!found) throw new Error(`media.${name} missing`)
  return found as {
    validate?: (value: unknown, options: unknown) => unknown
    defaultValue?: unknown
    required?: boolean
  }
}

describe('media collection rules', () => {
  const alt = field('alt')
  it('requires alt text unless the image is decorative', async () => {
    expect(await alt.validate?.('', { siblingData: {} })).toMatch(/Alt text is required/)
    expect(await alt.validate?.('   ', { siblingData: {} })).toMatch(/Alt text is required/)
    expect(await alt.validate?.(undefined, { siblingData: { decorative: false } })).toMatch(
      /required/,
    )
    expect(await alt.validate?.('A solar array', { siblingData: {} })).toBe(true)
    expect(await alt.validate?.('', { siblingData: { decorative: true } })).toBe(true)
  })

  it('fails closed: rights default to needs-clearing and are required', () => {
    const rights = field('rights')
    expect(rights.defaultValue).toBe('needs-clearing')
    expect(rights.required).toBe(true)
  })

  it('offers exactly the four rights values', async () => {
    const built = await config
    const media = built.collections.find((c) => c.slug === 'media')
    const rights = media?.fields.find((f) => 'name' in f && f.name === 'rights') as {
      options: { value: string }[]
    }
    expect(rights.options.map((o) => o.value)).toEqual([
      'own',
      'licensed',
      'public-domain',
      'needs-clearing',
    ])
  })
})
