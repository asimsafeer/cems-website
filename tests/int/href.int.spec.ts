import { describe, expect, it } from 'vitest'

import { isCurrent, isExternal, pathOf, safeHref } from '@/lib/href'

describe('safeHref', () => {
  it.each([
    ['/about', '/about'],
    ['/contact#enquiry', '/contact#enquiry'],
    ['#top', '#top'],
    ['https://www.floridhotels.com', 'https://www.floridhotels.com'],
    ['mailto:connect@cemsglobal.org', 'mailto:connect@cemsglobal.org'],
    ['tel:+92917086780', 'tel:+92917086780'],
  ])('keeps %s', (input, output) => expect(safeHref(input)).toBe(output))

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    '//evil.example',
    'data:text/html,x',
    'http://plain.example',
    'ftp://x',
  ])('rejects %s', (input) => expect(safeHref(input)).toBe('/'))

  it('returns # for empty input', () => {
    expect(safeHref('')).toBe('#')
    expect(safeHref(null)).toBe('#')
    expect(safeHref(undefined)).toBe('#')
  })
})

describe('isCurrent', () => {
  it('matches the exact path and ignores hash and query', () => {
    expect(isCurrent('/about', '/about')).toBe(true)
    expect(isCurrent('/contact', '/contact#enquiry')).toBe(true)
    expect(isCurrent('/about', '/team')).toBe(false)
  })
  it('only matches home exactly', () => {
    expect(isCurrent('/', '/')).toBe(true)
    expect(isCurrent('/about', '/')).toBe(false)
  })
  it('never marks external, mail or phone links', () => {
    expect(isCurrent('/', 'https://example.org')).toBe(false)
    expect(isCurrent('/', 'mailto:a@b.c')).toBe(false)
    expect(isCurrent('/', '#x')).toBe(false)
  })
  it('helpers', () => {
    expect(pathOf('/a/b?x=1#y')).toBe('/a/b')
    expect(isExternal('https://x.y')).toBe(true)
    expect(isExternal('/x')).toBe(false)
  })
})
