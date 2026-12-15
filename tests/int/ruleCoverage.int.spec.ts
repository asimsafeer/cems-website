import config from '@payload-config'
import { describe, expect, it } from 'vitest'

import { findUncheckedTextFields } from '@/fields/ruleText'
import { isWrapped } from '@/hooks/withCommonHooks'

/**
 * Every text, textarea and rich text field in these documents must run the content rules
 * (contract values, PO numbers, personal emails, 74M, BRT on Energy). A field that should not
 * (a key, a colour, a link) must say so with `exemptFromRules` or `custom.ruleExempt`.
 */
const RULE_CHECKED_COLLECTIONS = ['businesses', 'projects', 'case-studies'] as const
const RULE_CHECKED_GLOBALS = ['stats'] as const

describe('content rules cover every text field', () => {
  it.each(RULE_CHECKED_COLLECTIONS)('collection %s', async (slug) => {
    const built = await config
    const collection = built.collections.find((c) => c.slug === slug)
    expect(collection, slug).toBeDefined()
    expect(findUncheckedTextFields(collection?.fields ?? [])).toEqual([])
  })

  it.each(RULE_CHECKED_GLOBALS)('global %s', async (slug) => {
    const built = await config
    const global = built.globals.find((g) => g.slug === slug)
    expect(global, slug).toBeDefined()
    expect(findUncheckedTextFields(global?.fields ?? [])).toEqual([])
  })

  it('wraps the rule-checked documents so the override is audited', async () => {
    const built = await config
    for (const slug of RULE_CHECKED_COLLECTIONS) {
      expect(isWrapped(built.collections.find((c) => c.slug === slug) ?? {}), slug).toBe(true)
    }
    expect(isWrapped(built.globals.find((g) => g.slug === 'stats') ?? {})).toBe(true)
  })
})
