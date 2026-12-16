import { describe, expect, it } from 'vitest'

import { scanSource } from '../../scripts/lib/contentScan'

const scan = (code: string, file = 'x.tsx') => scanSource(file, code).map((f) => f.rule)

describe('static content scan', () => {
  it('lets interface labels through and flags sentences written into a component', () => {
    expect(scan('<a href="/about">Explore →</a>')).toEqual([])
    expect(scan('<button>Pause slideshow</button>')).toEqual([])
    expect(scan('<p>We design it and build it for you</p>')).toEqual(['hardcoded-copy'])
    expect(scan('<p>{x}We keep everything running every day</p>')).toEqual(['hardcoded-copy'])
  })

  it('flags placeholder links, leftovers, and "coming soon"', () => {
    expect(scan('<a href="#">x</a>')).toEqual(['placeholder-link'])
    expect(scan('// fine\nconst a = 1 // TODO later')).toEqual([])
    expect(scan('const a = <p>TODO</p>')).toEqual(['leftover'])
    expect(scan('<p>Coming soon</p>')).toEqual(['coming-soon'])
    expect(scan('const t = "lorem ipsum"', 'x.ts')).toEqual(['lorem'])
  })

  it('applies the content rules to literal strings', () => {
    expect(scan('const t = "74M passengers"', 'x.ts')).toContain('content:wrong-brt')
    expect(scan('const t = "ask me@gmail.com"', 'x.ts')).toContain('content:personal-email')
    expect(scan("const r = s.replace(/^m/, 'M$1,$2 l')", 'x.ts')).toEqual([])
  })

  it('does not treat code as copy', () => {
    expect(scan('export default async function HomePage() { return <div /> }')).toEqual([])
    expect(scan('const f = (a: A): B => a')).toEqual([])
  })
})
