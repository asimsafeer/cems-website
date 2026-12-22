import { describe, expect, it } from 'vitest'

import { findLoops, indexRedirects, normalisePath, resolveRedirect } from '@/lib/redirects'

describe('redirect resolution', () => {
  const map = indexRedirects([
    { from: '/old', to: '/middle' },
    { from: '/middle/', to: '/new' },
    { from: '/ext', to: 'https://example.org/x' },
  ])

  it('normalises addresses', () => {
    expect(normalisePath('/About/?a=1#x')).toBe('/About')
    expect(normalisePath('/')).toBe('/')
    expect(normalisePath('plain')).toBe('/plain')
  })

  it('follows a chain to its end so the visitor sees one hop', () => {
    expect(resolveRedirect('/old', map)).toBe('/new')
    expect(resolveRedirect('/old/', map)).toBe('/new')
    expect(resolveRedirect('/ext', map)).toBe('https://example.org/x')
  })

  it('returns null when nothing applies', () => {
    expect(resolveRedirect('/nothing', map)).toBeNull()
  })

  it('detects self redirects and circles', () => {
    expect(findLoops([{ from: '/a', to: '/a' }])).toEqual(['/a'])
    const loops = findLoops([
      { from: '/a', to: '/b' },
      { from: '/b', to: '/c' },
      { from: '/c', to: '/a' },
      { from: '/ok', to: '/fine' },
    ])
    expect(loops.sort()).toEqual(['/a', '/b', '/c'])
    expect(
      resolveRedirect(
        '/a',
        indexRedirects([
          { from: '/a', to: '/b' },
          { from: '/b', to: '/a' },
        ]),
      ),
    ).toBeNull()
  })

  it('accepts a sound set', () => {
    expect(
      findLoops([
        { from: '/a', to: '/b' },
        { from: '/c', to: 'https://x.org' },
      ]),
    ).toEqual([])
  })
})
