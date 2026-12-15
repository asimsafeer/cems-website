import type { Field } from 'payload'
import { describe, expect, it } from 'vitest'

import {
  exemptFromRules,
  findUncheckedTextFields,
  ruleOverrideField,
  ruleRichText,
  ruleText,
  ruleTextarea,
} from '@/fields/ruleText'
import { figureFields, NUMERIC_PATTERN } from '@/fields/figure'
import { validateHref } from '@/fields/linkField'

type Validate = (
  value: unknown,
  args: { data?: unknown; req?: unknown },
) => Promise<unknown> | unknown

const validatorOf = (field: { validate?: unknown }): Validate => field.validate as Validate

describe('ruleText factories', () => {
  const text = ruleText({ name: 'intro' })

  it('rejects rule violations and accepts clean text', async () => {
    expect(await validatorOf(text)('PKR 12 million', { data: {} })).toMatch(
      /money amount|contract value/,
    )
    expect(await validatorOf(text)('name@gmail.com', { data: {} })).toMatch(/personal email/)
    expect(await validatorOf(text)('300M+ journeys through the end of 2024', { data: {} })).toBe(
      true,
    )
    expect(await validatorOf(text)('', { data: {} })).toBe(true)
    expect(await validatorOf(text)(null, { data: {} })).toBe(true)
  })

  it('blocks BRT only on the Energy business', async () => {
    expect(await validatorOf(text)('BRT generators', { data: { kind: 'energy' } })).toMatch(
      /Energy/,
    )
    expect(await validatorOf(text)('BRT generators', { data: { kind: 'om' } })).toBe(true)
  })

  it('uses a custom Energy resolver (projects look up their business tags)', async () => {
    const field = ruleText(
      { name: 'scope' },
      { isEnergy: async (data) => data.energyOnly === true },
    )
    expect(await validatorOf(field)('Bus Rapid Transit', { data: { energyOnly: true } })).toMatch(
      /Energy/,
    )
    expect(await validatorOf(field)('Bus Rapid Transit', { data: { energyOnly: false } })).toBe(
      true,
    )
  })

  it('lets an admin override with the audit group active', async () => {
    expect(
      await validatorOf(text)('PKR 12 million', { data: { ruleOverride: { active: true } } }),
    ).toBe(true)
    expect(
      await validatorOf(text)('PKR 12 million', { data: { ruleOverride: { active: false } } }),
    ).not.toBe(true)
  })

  it('keeps an existing validator and runs it first', async () => {
    const field = ruleText({
      name: 'x',
      validate: (v: string | null | undefined) => (v === 'bad' ? 'nope' : true),
    })
    expect(await validatorOf(field)('bad', { data: {} })).toBe('nope')
    expect(await validatorOf(field)('PKR 5', { data: {} })).toMatch(/money/)
  })

  it('checks textarea and rich text fields', async () => {
    const area = ruleTextarea({ name: 'body' })
    expect(await validatorOf(area)('PO-2025-441', { data: {} })).toMatch(/PO or contract number/)
    const rich = ruleRichText({ name: 'story' })
    const state = { root: { children: [{ children: [{ text: 'Rs. 500 per unit' }] }] } }
    expect(await validatorOf(rich)(state, { data: {} })).toMatch(/money amount/)
  })

  it('requires an audit note when the override is on', () => {
    const group = ruleOverrideField()
    const note = group.fields.find((f) => 'name' in f && f.name === 'note') as {
      validate: (v: unknown, a: { siblingData: unknown }) => unknown
    }
    expect(note.validate('', { siblingData: { active: true } })).toMatch(/audit note/i)
    expect(note.validate('Flagged "Rs." in a place name', { siblingData: { active: true } })).toBe(
      true,
    )
    expect(note.validate('', { siblingData: { active: false } })).toBe(true)
  })
})

describe('findUncheckedTextFields', () => {
  it('lists raw text fields, including those nested in arrays, tabs and groups', () => {
    const fields: Field[] = [
      { name: 'slug', type: 'text' }, // identifiers generated from the title are not prose
      { name: 'id', type: 'text' }, // row ids Payload adds to arrays
      { name: 'headline', type: 'text' },
      ruleText({ name: 'intro' }),
      exemptFromRules({ name: 'key', type: 'text' }, 'identifier'),
      {
        name: 'steps',
        type: 'array',
        fields: [{ name: 'title', type: 'text' }, ruleTextarea({ name: 'text' })],
      },
      {
        type: 'tabs',
        tabs: [{ label: 'T', fields: [{ name: 'lead', type: 'textarea' }] }],
      },
      { name: 'meta', type: 'group', fields: [{ name: 'headline', type: 'text' }] },
    ]
    expect(findUncheckedTextFields(fields)).toEqual([
      'headline',
      'steps.title',
      'lead',
      'meta.headline',
    ])
  })
})

describe('figure and link fields', () => {
  it('accepts comma-safe numbers only', () => {
    for (const ok of ['5.2', '345,000', '300', '0', '1,234.5'])
      expect(NUMERIC_PATTERN.test(ok), ok).toBe(true)
    for (const bad of ['300M+', 'abc', '1,23', '', '5.', ' 5'])
      expect(NUMERIC_PATTERN.test(bad), bad).toBe(false)
  })

  it('builds a value/unit/caption row', () => {
    const [row] = figureFields()
    expect(row?.type).toBe('row')
  })

  it('validates hrefs', () => {
    expect(validateHref('/contact')).toBe(true)
    expect(validateHref('https://example.org')).toBe(true)
    expect(validateHref('mailto:connect@cemsglobal.org')).toBe(true)
    expect(validateHref('#')).toMatch(/goes nowhere/)
    expect(validateHref('javascript:alert(1)')).toMatch(/site path/)
    expect(validateHref('//evil.example')).toMatch(/site path/)
    expect(validateHref('')).toBe(true)
  })
})
