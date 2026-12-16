/**
 * Phase 3, tasks 5 and 6: turns the prototype's images into upload-ready files and records, for
 * each one, the alt text, credit, rights and focal point the media importer needs.
 *
 *   pnpm optimise:images                 reads reference/site/assets, needs scripts/out/image-refs.json
 *   pnpm optimise:images --source <dir>  another copy of the prototype's site folder
 *
 * Writes
 *   scripts/out/images/                  the optimised files (git-ignored, about 5 MB)
 *   scripts/out/media-manifest.json      one record per distinct image (committed)
 *   docs/media-rights.md                 rights, budgets and what still needs clearing (committed)
 *
 * Exits 1 when any image has no alt text (and is not marked decorative), is over a size limit
 * without being a hero image, or is not used anywhere.
 */
import fs from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

import type { ImageRef } from './lib/imageRefs'
import {
  checkSvg,
  fingerprint,
  optimiseLogo,
  optimisePhoto,
  sameImage,
  type Fingerprint,
} from './lib/images'
import { buildMediaManifest, kindOf, type Optimised, type Source } from './lib/mediaManifest'
import { renderMediaReport } from './lib/mediaReport'
import { MEDIA_OVERRIDES } from './data/media-manifest'

const ROOT = path.resolve(import.meta.dirname, '..')
const { values } = parseArgs({
  options: { source: { type: 'string', default: path.join(ROOT, 'reference/site') } },
})
const assets = path.join(path.resolve(values.source as string), 'assets')
const IMAGES_OUT = path.join(ROOT, 'scripts/out/images')

const IMAGE = /\.(jpe?g|png|webp|svg)$/i

function listImages(dir: string, prefix = ''): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory())
      return entry.name === 'docs'
        ? []
        : listImages(path.join(dir, entry.name), `${prefix}${entry.name}/`)
    return IMAGE.test(entry.name) ? [`${prefix}${entry.name}`] : []
  })
}

type Item = { path: string; source: Source; print: Fingerprint | null; buffer: Buffer }

async function main() {
  const refs = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'scripts/out/image-refs.json'), 'utf8'),
  ) as ImageRef[]

  const items: Item[] = []
  for (const file of listImages(assets).sort()) {
    const buffer = fs.readFileSync(path.join(assets, file))
    if (file.endsWith('.svg')) {
      const check = checkSvg(buffer.toString('utf8'))
      if (!check.ok) throw new Error(`${file}: ${check.reason}`)
      items.push({
        path: file,
        buffer,
        print: null,
        source: { path: file, bytes: buffer.length, width: check.width, height: check.height },
      })
      continue
    }
    const print = await fingerprint(buffer)
    items.push({
      path: file,
      buffer,
      print,
      source: { path: file, bytes: buffer.length, width: print.width, height: print.height },
    })
  }

  // Group pictures that are the same image (a re-encode or a smaller copy). Keep the biggest one.
  const groups: Item[][] = []
  for (const item of items) {
    const home = item.print
      ? groups.find((g) => g[0]?.print && sameImage(g[0].print, item.print as Fingerprint))
      : undefined
    if (home) home.push(item)
    else groups.push([item])
  }
  const area = (item: Item) => item.source.width * item.source.height
  const resolved = groups.map((group) => {
    const sorted = [...group].sort(
      (a, b) => area(b) - area(a) || a.path.length - b.path.length || a.path.localeCompare(b.path),
    )
    return { canonical: sorted[0] as Item, aliases: sorted.slice(1).map((i) => i.path) }
  })

  fs.rmSync(IMAGES_OUT, { recursive: true, force: true })
  fs.mkdirSync(IMAGES_OUT, { recursive: true })

  const built: Parameters<typeof buildMediaManifest>[0]['groups'] = []
  for (const { canonical, aliases } of resolved) {
    const hero = [canonical.path, ...aliases].some((p) => MEDIA_OVERRIDES[p]?.hero)
    let optimised: Optimised
    let outBuffer: Buffer
    if (canonical.path.endsWith('.svg')) {
      outBuffer = canonical.buffer
      optimised = {
        extension: 'svg',
        mime: 'image/svg+xml',
        width: canonical.source.width,
        height: canonical.source.height,
        bytes: canonical.buffer.length,
        quality: null,
        avifBytes: null,
      }
    } else {
      const result =
        kindOf(canonical.path) === 'logo'
          ? await optimiseLogo(canonical.buffer)
          : await optimisePhoto(canonical.buffer, { hero })
      outBuffer = result.buffer
      optimised = { ...result }
    }
    built.push({ key: canonical.path, aliases, source: canonical.source, optimised })
    const record = `${canonical.path.replace(/\.[^.]+$/, '').replaceAll('/', '-')}.${optimised.extension}`
    fs.writeFileSync(path.join(IMAGES_OUT, record), outBuffer)
  }

  const { records, problems } = buildMediaManifest({ groups: built, refs })

  fs.writeFileSync(
    path.join(ROOT, 'scripts/out/media-manifest.json'),
    `${JSON.stringify(records, null, 2)}\n`,
  )
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true })
  fs.writeFileSync(
    path.join(ROOT, 'docs/media-rights.md'),
    renderMediaReport(records, `${items.length} files in the prototype's assets folder`),
  )

  console.log(`${items.length} files -> ${records.length} distinct images in scripts/out/images`)
  const total = records.reduce((s, r) => s + r.bytes, 0)
  const was = records.reduce((s, r) => s + r.sourceBytes, 0)
  console.log(`  ${(was / 1048576).toFixed(1)} MB -> ${(total / 1048576).toFixed(1)} MB`)
  console.log(
    `  rights: ${['own', 'licensed', 'public-domain', 'needs-clearing'].map((r) => `${r} ${records.filter((x) => x.rights === r).length}`).join(', ')}`,
  )
  if (problems.length > 0) {
    console.error(`\n${problems.length} problem(s):\n  ${problems.join('\n  ')}`)
    process.exit(1)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
