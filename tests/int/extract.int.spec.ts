import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import { JSDOM } from 'jsdom'
import { describe, expect, it } from 'vitest'

import { PAGES } from '../../scripts/data/prototype-blocks'
import { COPY_SELECTORS } from '../../scripts/data/copy-selectors'
import { harvestSections, harvestSelectors, MissingCopyError } from '../../scripts/lib/copy'
import { evaluateBlocks, extractPageBlocks, scriptCopy } from '../../scripts/lib/prototype'
import { svgPathProblem } from '@/lib/integrity'

const ROOT = path.resolve(import.meta.dirname, '../..')
const OUT = path.join(ROOT, 'scripts/out')
const read = <T = unknown>(name: string): T =>
  JSON.parse(fs.readFileSync(path.join(OUT, name), 'utf8')) as T

describe('prototype sandbox', () => {
  const html = `<script>
    {
      const ICON = { a: "x" }
      const ROWS = [["one", 1], ["two", 2]]
      const WITH_HELPER = ROWS.map((r) => r[0] + ICON.a)
      const el = document.getElementById("nope")
      const NOT_WANTED = [1]
    }
  </script>
  <script src="site.js"></script>`

  it('reads constants inside a block, in order, and only the wanted ones', () => {
    const blocks = extractPageBlocks(html, ['ROWS', 'WITH_HELPER'])
    expect(blocks).toEqual({
      ROWS: [
        ['one', 1],
        ['two', 2],
      ],
      WITH_HELPER: ['onex', 'twox'],
    })
  })

  it('skips constants that need the DOM instead of failing', () => {
    expect(() => evaluateBlocks('{ const el = document.body; const A = [1] }', ['A'])).not.toThrow()
  })

  it('gives the data no access to the machine', () => {
    const probe = evaluateBlocks(
      `{ const T = [typeof process, typeof require, typeof fetch, typeof globalThis.process] }`,
      ['T'],
    )
    expect(probe.T).toEqual(['undefined', 'undefined', 'undefined', 'undefined'])
  })

  it('does not run code that never ends or builds code from strings', () => {
    expect(evaluateBlocks('{ const LOOP = (() => { while (true) {} })() }', ['LOOP'])).toEqual({})
    expect(evaluateBlocks('{ const EV = eval("1+1") }', ['EV'])).toEqual({})
    expect(evaluateBlocks('{ const FN = new Function("return 1")() }', ['FN'])).toEqual({})
  })
})

describe('copy written by the prototype scripts', () => {
  it('reads template strings and array literals, with expressions marked', () => {
    const copy = scriptCopy(`{
      $("total").innerHTML = \`<b>193<i> kW</i></b><span>installed at our own sites</span><b>\${D.own.length}</b>\`
      $("list").innerHTML = ["First", "Second"].map((m) => \`<li>\${esc(m)}</li>\`).join("")
      $("plain").textContent = "Hello"
      $(dynamic).innerHTML = "ignored"
    }`)
    expect(copy.map((c) => c.id)).toEqual(['total', 'list', 'plain'])
    expect(copy[0]?.text).toBe('193 kW installed at our own sites {D.own.length}')
    expect(copy[1]?.items).toEqual(['First', 'Second'])
    expect(copy[2]?.text).toBe('Hello')
  })
})

describe('hard-coded copy selectors', () => {
  const doc = new JSDOM(`<body>
    <header id="top" class="hero"><span class="eyebrow">Hi</span><h1>Line one<br><span>two</span></h1>
      <p class="lead">Lead text.</p><a class="btn" href="contact.html#enquiry">Talk</a></header>
    <section id="s1"><span class="eyebrow">Eyebrow</span><h2>Heading</h2><p>Body</p><ul><li>A</li><li>B</li></ul>
      <div id="bgrid"><p>generated, ignored</p></div></section>
  </body>`).window.document

  it('harvests sections generically', () => {
    const sections = harvestSections(doc)
    expect(sections.map((s) => s.id)).toEqual(['top', 's1'])
    expect(sections[0]).toMatchObject({
      eyebrow: 'Hi',
      lead: 'Lead text.',
      buttons: [{ text: 'Talk', href: 'contact.html#enquiry' }],
    })
    expect(sections[1]).toMatchObject({
      heading: 'Heading',
      paragraphs: ['Body'],
      listItems: ['A', 'B'],
    })
    expect(sections[1]?.paragraphs).not.toContain('generated, ignored')
  })

  it('reads explicit selectors as text, html and lists', () => {
    const got = harvestSelectors('t.html', doc, [
      { key: 'h1', selector: 'h1', read: 'html' },
      { key: 'items', selector: 'li', all: true },
      { key: 'maybe', selector: '.nothing', optional: true },
    ])
    expect(got).toEqual({
      h1: 'Line one<br>\n<span>two</span>'.replace('\n', ''),
      items: ['A', 'B'],
    })
  })

  it('stops when a required selector matches nothing', () => {
    expect(() => harvestSelectors('t.html', doc, [{ key: 'gone', selector: '.nothing' }])).toThrow(
      MissingCopyError,
    )
  })
})

describe('committed extractor output (scripts/out)', () => {
  const index = read<{ blocks: Record<string, Record<string, number>> }>('index.json')

  it('has every block of every page with the expected size', () => {
    for (const [file, specs] of Object.entries(PAGES)) {
      const page = file.replace('.html', '')
      for (const spec of specs) {
        const raw = path.join(OUT, `raw/${page}.${spec.name}.json`)
        expect(fs.existsSync(raw), `${page}.${spec.name}`).toBe(true)
        if (spec.count !== undefined)
          expect(index.blocks[page]?.[spec.name], `${page}.${spec.name}`).toBe(spec.count)
      }
    }
  })

  it('keeps one example tuple of each kind in its documented shape', () => {
    const projects =
      read<{ b: string; t: string; r: string[]; k?: number }[]>('raw/projects.P.json')
    expect(projects).toHaveLength(22)
    expect(projects[0]).toMatchObject({ b: 'en', k: 1 })
    const mep = read<unknown[][]>('raw/projects.MEP.json')
    expect(mep).toHaveLength(53)
    expect(mep[0]).toHaveLength(11) // title, client, place, region, year, yearLabel, sector, scope, figure value, figure label, flagship
    const ms = read<unknown[][]>('raw/about.MS.json')
    expect(ms[1]).toEqual(['2020', 'First Peshawar BRT contract', expect.any(String), 'O&M', 0])
    const docs = read<string[][]>('raw/projects.DOCS.json')
    expect(docs).toHaveLength(11)
    expect(docs.every((row) => row.length === 5 && row[3]?.endsWith('.pdf'))).toBe(true)
  })

  it('shares one client list across the pages that copy it', () => {
    expect(read<unknown[]>('raw/index.LOGOS.json')).toHaveLength(20)
    expect(read<unknown[]>('raw/index.WORDMARKS.json')).toHaveLength(9)
  })

  it('has 144 unique districts with valid shapes', () => {
    const districts =
      read<{ id: string; name: string; p: string; cx: number; cy: number; d: string }[]>(
        'districts.json',
      )
    expect(districts).toHaveLength(144)
    expect(new Set(districts.map((d) => d.id)).size).toBe(144)
    const bad = districts.filter((d) => svgPathProblem(d.d) !== true).map((d) => d.id)
    expect(bad).toEqual([])
    const provinces = Object.fromEntries(
      [...new Set(districts.map((d) => d.p))].map((p) => [
        p,
        districts.filter((d) => d.p === p).length,
      ]),
    )
    expect(provinces).toEqual({ kp: 37, pj: 36, bl: 30, sd: 23, ajk: 10, gb: 7, ict: 1 })
  })

  it('has copy for every page, with the required selectors', () => {
    const copy =
      read<Record<string, { sections: { id: string }[]; selectors: Record<string, unknown> }>>(
        'copy.json',
      )
    for (const file of Object.keys(PAGES)) {
      const page = file.replace('.html', '')
      expect(copy[page]?.sections.length, page).toBeGreaterThan(3)
      for (const entry of COPY_SELECTORS[file] ?? []) {
        if (!entry.optional)
          expect(copy[page]?.selectors[entry.key], `${page}.${entry.key}`).toBeTruthy()
      }
    }
    const contact = copy.contact?.selectors as { faqQuestions: string[]; faqAnswersHtml: string[] }
    expect(contact.faqQuestions).toHaveLength(6)
    expect(contact.faqAnswersHtml).toHaveLength(6)
  })

  const hasPrototype = fs.existsSync(path.join(ROOT, 'reference/site/index.html'))
  it.skipIf(!hasPrototype)(
    'is up to date with the prototype copy in reference/site',
    () => {
      const run = spawnSync('npx', ['tsx', 'scripts/extract-prototype.ts', '--check'], {
        cwd: ROOT,
        encoding: 'utf8',
      })
      expect(run.stderr + run.stdout).toContain('up to date')
      expect(run.status).toBe(0)
    },
    60_000,
  )
})
