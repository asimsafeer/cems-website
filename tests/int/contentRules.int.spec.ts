import { describe, expect, it } from 'vitest'

import { checkText, findViolations, lexicalToText } from '@/lib/contentRules'

const rejects = (text: string, rule: string, context = {}) =>
  expect(findViolations(text, context).map((v) => v.rule)).toContain(rule)

describe('content rules: rejected', () => {
  it('rejects "PKR 12 million" (currency and million)', () => {
    rejects('PKR 12 million', 'currency')
    rejects('PKR 12 million', 'million')
  })
  it('rejects other money forms', () => {
    rejects('Rs. 4,500 per unit', 'currency')
    rejects('worth USD 1.2', 'currency')
    rejects('a $300 budget', 'currency')
    rejects('₨ 5', 'currency')
    rejects('3.5 crore contract', 'million')
    rejects('40 lakh', 'million')
  })
  it('rejects PO and contract numbers', () => {
    rejects('PO-2025-441', 'po-number')
    rejects('Work order WO 2025/12 was issued', 'po-number')
    rejects('contract no. ABC-1234', 'po-number')
    rejects('agreement # 7788-A', 'po-number')
  })
  it('rejects personal emails', () => {
    rejects('name@gmail.com', 'personal-email')
    rejects('write to a.b+c@yahoo.com', 'personal-email')
    rejects('x@hotmail.com', 'personal-email')
  })
  it('rejects "74M passengers"', () => {
    rejects('74M passengers', 'wrong-brt')
    rejects('74 million journeys', 'wrong-brt')
  })
  it('rejects a BRT mention only on the Energy business', () => {
    rejects('We also run BRT generators', 'brt-on-energy', { energy: true })
    rejects('Bus Rapid Transit experience', 'brt-on-energy', { energy: true })
    expect(findViolations('BRT generators and pumps', { energy: false })).toEqual([])
    expect(findViolations('BRT generators and pumps')).toEqual([])
  })
  it('returns the editor message from checkText', () => {
    expect(checkText('name@gmail.com')).toMatch(/personal email/)
  })
})

describe('content rules: accepted', () => {
  it.each([
    '300M+ journeys through the end of 2024',
    '86.5M journeys in 2024',
    '300,000 to 345,000+ commuters a day',
    '5.2 MW of solar, 5,800 t CO2 a year',
    'connect@cemsglobal.org',
    'inquiries@floridhotels.com',
    '599 MW across four plants',
    'Tender in December 2025',
    '',
  ])('accepts %j', (text) => {
    expect(findViolations(text)).toEqual([])
    expect(checkText(text)).toBe(true)
  })
  it('treats null and undefined as clean', () => {
    expect(findViolations(null)).toEqual([])
    expect(findViolations(undefined)).toEqual([])
  })
  it('does not flag the word "million" without a number', () => {
    expect(findViolations('millions of commuters')).toEqual([])
  })
})

describe('lexicalToText', () => {
  it('collects text from nested nodes', () => {
    const state = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'Hello ' },
              { type: 'text', text: 'PKR 5' },
            ],
          },
          { type: 'list', children: [{ children: [{ type: 'text', text: 'second' }] }] },
        ],
      },
    }
    const text = lexicalToText(state)
    expect(text).toContain('Hello')
    expect(text).toContain('second')
    expect(findViolations(text).map((v) => v.rule)).toContain('currency')
  })
  it('is safe on empty and malformed input', () => {
    expect(lexicalToText(null)).toBe('')
    expect(lexicalToText('x')).toBe('')
    expect(lexicalToText({ root: {} })).toBe('')
  })
})
