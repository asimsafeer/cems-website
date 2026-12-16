/**
 * Phase 3, task 1: reads the approved prototype and writes what it finds as JSON under
 * `scripts/out/`, which is committed so a reviewer can diff it.
 *
 *   pnpm extract:prototype                 reads reference/site (git-ignored copy of site/)
 *   pnpm extract:prototype --source <dir>  reads another copy of the prototype's site folder
 *   pnpm extract:prototype --check         does not write; fails if the committed output is stale
 *
 * Nothing runs the prototype's own code beyond evaluating its data constants in a sandbox (see
 * scripts/lib/prototype.ts): no network, no file system, no `require`.
 *
 * Output
 *   out/raw/<page>.<NAME>.json   each data constant exactly as the prototype holds it (tuples kept)
 *   out/districts.json           the 144 map entries, sorted by id
 *   out/copy.json                hard-coded copy: sections, selectors, copy written by scripts
 *   out/image-refs.json          every image use with its alt text, credit and focal point
 *   out/index.json               source file hashes and the count of every block
 */
import { JSDOM } from 'jsdom'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

import { COPY_SELECTORS } from './data/copy-selectors'
import { PAGES } from './data/prototype-blocks'
import { harvestSections, harvestSelectors } from './lib/copy'
import { collectImageRefs, type PageData } from './lib/imageRefs'
import { extractPageBlocks, inlineScripts, scriptCopy } from './lib/prototype'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = path.join(ROOT, 'scripts/out')

const { values } = parseArgs({
  options: {
    source: { type: 'string', default: path.join(ROOT, 'reference/site') },
    check: { type: 'boolean', default: false },
  },
})

const sourceDir = path.resolve(values.source as string)
const sha = (text: string | Buffer) => createHash('sha256').update(text).digest('hex').slice(0, 16)

/** Stable JSON: two-space indent, trailing newline, so diffs show only real changes. */
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`

const size = (value: unknown): number =>
  Array.isArray(value)
    ? value.length
    : value && typeof value === 'object'
      ? Object.keys(value).length
      : 1

type Files = Map<string, string>
const files: Files = new Map()
const index: {
  sources: Record<string, string>
  blocks: Record<string, Record<string, number>>
} = { sources: {}, blocks: {} }

const pageData: PageData[] = []

for (const [file, specs] of Object.entries(PAGES)) {
  const html = fs.readFileSync(path.join(sourceDir, file), 'utf8')
  const page = file.replace('.html', '')
  index.sources[file] = sha(html)
  const blocks = extractPageBlocks(
    html,
    specs.map((spec) => spec.name),
  )
  pageData.push({
    page,
    document: new JSDOM(html).window.document,
    data: blocks as Record<string, unknown>,
  })
  index.blocks[page] = {}
  for (const spec of specs) {
    const value = blocks[spec.name]
    if (value === undefined) throw new Error(`${file}: data constant ${spec.name} was not found`)
    if (spec.count !== undefined && size(value) !== spec.count) {
      throw new Error(`${file}: ${spec.name} has ${size(value)} entries, expected ${spec.count}`)
    }
    index.blocks[page][spec.name] = size(value)
    files.set(`raw/${page}.${spec.name}.json`, json(value))
  }
}

// The same client lists are copied onto four pages; they must agree or the import would pick one silently.
const logos = ['index', 'contact', 'poultry', 'projects'].map((page) => {
  const html = fs.readFileSync(path.join(sourceDir, `${page}.html`), 'utf8')
  return JSON.stringify(extractPageBlocks(html, ['LOGOS', 'WORDMARKS']))
})
if (new Set(logos).size !== 1) {
  throw new Error('LOGOS or WORDMARKS differ between index, contact, poultry and projects')
}

// Map shapes: the file is a flat array of { id, name, p, cx, cy, d }.
const districts = JSON.parse(
  fs.readFileSync(path.join(sourceDir, 'assets/pakistan-districts.json'), 'utf8'),
) as { id: string; name: string; p: string; cx: number; cy: number; d: string }[]
if (districts.length !== 144) throw new Error(`Expected 144 districts, found ${districts.length}`)
if (new Set(districts.map((d) => d.id)).size !== 144) throw new Error('District ids are not unique')
files.set(
  'districts.json',
  json([...districts].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))),
)
index.blocks.districts = { entries: districts.length }

// Hard-coded copy.
const copy: Record<string, unknown> = {}
for (const file of Object.keys(PAGES)) {
  const html = fs.readFileSync(path.join(sourceDir, file), 'utf8')
  const document = new JSDOM(html).window.document // scripts are not run
  copy[file.replace('.html', '')] = {
    sections: harvestSections(document).map(({ links, ...section }) => ({
      ...section,
      links: links.filter((link) => !link.href.startsWith('#') || section.id !== 'footer'),
    })),
    selectors: harvestSelectors(file, document, COPY_SELECTORS[file] ?? []),
    script: inlineScripts(html).flatMap((script) => scriptCopy(script)),
  }
}
files.set('copy.json', json(copy))
files.set('image-refs.json', json(collectImageRefs(pageData)))
files.set('index.json', json(index))

if (values.check) {
  const stale = [...files].filter(([name, content]) => {
    const target = path.join(OUT, name)
    return !fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== content
  })
  if (stale.length > 0) {
    console.error(
      `Out of date: ${stale.map(([name]) => name).join(', ')}. Run pnpm extract:prototype.`,
    )
    process.exit(1)
  }
  console.log(`scripts/out is up to date (${files.size} files).`)
} else {
  for (const [name, content] of files) {
    const target = path.join(OUT, name)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, content)
  }
  console.log(`Wrote ${files.size} files to scripts/out from ${path.relative(ROOT, sourceDir)}.`)
  for (const [page, counts] of Object.entries(index.blocks)) {
    console.log(
      `  ${page.padEnd(12)} ${Object.entries(counts)
        .map(([k, v]) => `${k}:${v}`)
        .join(' ')}`,
    )
  }
}
