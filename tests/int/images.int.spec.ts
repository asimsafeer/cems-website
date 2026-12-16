import fs from 'node:fs'
import path from 'node:path'

import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import { Media } from '@/collections/Media'
import { MEDIA_OVERRIDES } from '../../scripts/data/media-manifest'
import {
  checkSvg,
  fingerprint,
  MAX_BYTES,
  MAX_WIDTH,
  optimiseLogo,
  optimisePhoto,
  outputName,
  sameImage,
} from '../../scripts/lib/images'
import type { ImageRef } from '../../scripts/lib/imageRefs'
import { buildMediaManifest, type MediaRecord } from '../../scripts/lib/mediaManifest'
import { HOSPITALITY_FIRST_VIEW_BUDGET, hospitalityFirstView } from '../../scripts/lib/mediaReport'

const ROOT = path.resolve(import.meta.dirname, '../..')

/** A picture with large coloured blocks (so two seeds look different) and fine noise (so it is heavy to encode). */
async function photo(width: number, height: number, seed = 1): Promise<Buffer> {
  let state = seed
  const next = () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff
    return (state >> 16) & 0xff
  }
  const blocks = Array.from({ length: 6 * 4 * 3 }, next)
  const pixels = Buffer.alloc(width * height * 3)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const block = (Math.floor((y / height) * 4) * 6 + Math.floor((x / width) * 6)) * 3
      for (let c = 0; c < 3; c++) {
        const noise = (next() - 128) / 5
        pixels[(y * width + x) * 3 + c] = Math.max(
          0,
          Math.min(255, (blocks[block + c] ?? 0) + noise),
        )
      }
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 3 } })
    .jpeg({ quality: 95 })
    .toBuffer()
}

describe('image optimisation', () => {
  it('caps the width at 1600 and never enlarges', async () => {
    const big = await optimisePhoto(await photo(2400, 1200), { hero: true })
    expect(big.width).toBe(MAX_WIDTH)
    expect(big.height).toBe(800)
    expect(big.mime).toBe('image/webp')
    const small = await optimisePhoto(await photo(500, 300))
    expect(small.width).toBe(500)
  })

  it('brings a photo under 300 KB unless it is a hero image', { timeout: 60_000 }, async () => {
    const source = await photo(2000, 1400, 7)
    const normal = await optimisePhoto(source)
    expect(normal.bytes).toBeLessThanOrEqual(MAX_BYTES)
    const hero = await optimisePhoto(source, { hero: true })
    expect(hero.width).toBe(MAX_WIDTH)
    expect(hero.quality).toBe(78)
  })

  it('removes EXIF, including GPS', async () => {
    const withGps = await sharp(await photo(200, 100))
      .withExif({
        IFD0: { Copyright: 'x' },
        IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '34/1 0/1 0/1' },
      })
      .jpeg()
      .toBuffer()
    expect((await sharp(withGps).metadata()).exif).toBeDefined()
    const out = await optimisePhoto(withGps)
    expect((await sharp(out.buffer).metadata()).exif).toBeUndefined()
    expect(out.buffer.includes(Buffer.from('GPS'))).toBe(false)
  })

  it('keeps transparency: logos stay PNG with the real size', async () => {
    const logo = await sharp({
      create: {
        width: 305,
        height: 320,
        channels: 4,
        background: { r: 234, g: 118, b: 34, alpha: 0.5 },
      },
    })
      .png()
      .toBuffer()
    const out = await optimiseLogo(logo)
    expect(out.mime).toBe('image/png')
    expect([out.width, out.height]).toEqual([305, 320])
    expect((await sharp(out.buffer).metadata()).hasAlpha).toBe(true)
  })

  it('recognises a smaller re-encode of the same picture, and tells different pictures apart', async () => {
    const original = await photo(1600, 900, 3)
    const smaller = await sharp(original).resize({ width: 1000 }).jpeg({ quality: 60 }).toBuffer()
    const other = await photo(1600, 900, 99)
    const a = await fingerprint(original)
    expect(sameImage(a, await fingerprint(smaller))).toBe(true)
    expect(sameImage(a, await fingerprint(other))).toBe(false)
  })

  it('accepts a plain SVG and rejects scripts and handlers', () => {
    expect(checkSvg('<svg viewBox="0 0 405 405"><path d="M0 0"/></svg>')).toEqual({
      ok: true,
      width: 405,
      height: 405,
    })
    expect(checkSvg('<svg viewBox="0 0 1 1"><script>1</script></svg>').ok).toBe(false)
    expect(checkSvg('<svg viewBox="0 0 1 1" onload="x()"></svg>').ok).toBe(false)
    expect(checkSvg('<svg viewBox="0 0 1 1"><image href="https://x.test/a.png"/></svg>').ok).toBe(
      false,
    )
    expect(checkSvg('<svg><path/></svg>').ok).toBe(false)
  })

  it('names files with the folder as a prefix', () => {
    expect(outputName('hosp/deluxe-1.jpg', 'webp')).toBe('hosp-deluxe-1.webp')
    expect(outputName('logos/unhcr.png', 'png')).toBe('logos-unhcr.png')
  })
})

describe('media manifest builder', () => {
  const optimised = {
    extension: 'webp',
    mime: 'image/webp',
    width: 1600,
    height: 900,
    bytes: 100_000,
    quality: 78,
    avifBytes: 60_000,
  }
  const source = (p: string) => ({ path: p, bytes: 300_000, width: 1600, height: 900 })
  const ref = (file: string, extra: Partial<ImageRef> = {}): ImageRef => ({
    file,
    page: 'index',
    where: 'somewhere',
    ...extra,
  })

  it('takes the longest alt text the prototype gave, and its credit and focal point', () => {
    const { records, problems } = buildMediaManifest({
      groups: [
        { key: 'naguman-shed-2.jpg', aliases: [], source: source('naguman-shed-2.jpg'), optimised },
      ],
      refs: [
        ref('naguman-shed-2.jpg', { alt: 'Short' }),
        ref('naguman-shed-2.jpg', { alt: 'A longer description', credit: 'Photo: X' }),
      ],
    })
    expect(problems).toEqual([])
    expect(records[0]).toMatchObject({
      alt: 'A longer description',
      credit: 'Photo: X',
      rights: 'own',
      focal: { x: 50, y: 85 },
    })
  })

  it('treats client logos and goal icons as licensed, web photos as needing clearing', () => {
    const { records } = buildMediaManifest({
      groups: [
        {
          key: 'logos/unhcr.png',
          aliases: [],
          source: source('logos/unhcr.png'),
          optimised: { ...optimised, extension: 'png', mime: 'image/png' },
        },
        {
          key: 'sdg-7.svg',
          aliases: [],
          source: source('sdg-7.svg'),
          optimised: { ...optimised, extension: 'svg', mime: 'image/svg+xml' },
        },
        { key: 'ikd-peshawar.jpg', aliases: [], source: source('ikd-peshawar.jpg'), optimised },
      ],
      refs: [
        ref('logos/unhcr.png', { alt: 'UNHCR' }),
        ref('sdg-7.svg', { alt: 'Goal 7' }),
        ref('ikd-peshawar.jpg', { alt: 'IKD' }),
      ],
    })
    const byKey = Object.fromEntries(records.map((r) => [r.key, r]))
    expect(byKey['logos/unhcr.png']?.rights).toBe('licensed')
    expect(byKey['sdg-7.svg']?.rights).toBe('licensed')
    expect(byKey['ikd-peshawar.jpg']).toMatchObject({ rights: 'needs-clearing' })
    expect(byKey['ikd-peshawar.jpg']?.clearingOwner).toBeTruthy()
  })

  it('reports an image with no alt text, an oversize non-hero photo and a missing file', () => {
    const { problems } = buildMediaManifest({
      groups: [
        {
          key: 'a.jpg',
          aliases: [],
          source: source('a.jpg'),
          optimised: { ...optimised, bytes: 400_000 },
        },
      ],
      refs: [ref('a.jpg', { alt: '' }), ref('gone.jpg', { alt: 'x' })],
    })
    expect(problems.join('\n')).toMatch(/a\.jpg: no alt text/)
    expect(problems.join('\n')).toMatch(/a\.jpg: 391 KB, over the 300 KB limit/)
    expect(problems.join('\n')).toMatch(/gone\.jpg, which is not in assets/)
  })

  it('applies an override found through an alias', () => {
    const { records } = buildMediaManifest({
      groups: [
        {
          key: 'hosp/florid-night.jpg',
          aliases: ['florid-night.jpg'],
          source: source('hosp/florid-night.jpg'),
          optimised: { ...optimised, bytes: 400_000 },
        },
      ],
      refs: [ref('florid-night.jpg', { alt: 'Night' })],
    })
    expect(records[0]?.hero).toBe(true)
    expect(records[0]?.focal).toEqual({ x: 18, y: 50 })
  })
})

describe('committed media manifest (scripts/out/media-manifest.json)', () => {
  const records = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'scripts/out/media-manifest.json'), 'utf8'),
  ) as MediaRecord[]
  const refs = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'scripts/out/image-refs.json'), 'utf8'),
  ) as ImageRef[]

  it('gives every image alt text or an explicit decorative flag', () => {
    expect(records.filter((r) => !r.decorative && !r.alt?.trim()).map((r) => r.key)).toEqual([])
  })

  it('stores true sizes, at most 1600 wide, and no oversize photo except heroes', () => {
    for (const r of records) {
      expect(r.width, r.key).toBeGreaterThan(0)
      expect(r.width, r.key).toBeLessThanOrEqual(MAX_WIDTH)
      if (r.kind === 'photo' && !r.hero) expect(r.bytes, r.key).toBeLessThanOrEqual(MAX_BYTES)
    }
  })

  it('has unique file names and one record for every image the prototype uses', () => {
    expect(new Set(records.map((r) => r.filename)).size).toBe(records.length)
    const covered = new Set(records.flatMap((r) => [r.key, ...r.aliases]))
    expect(refs.filter((ref) => !covered.has(ref.file)).map((ref) => ref.file)).toEqual([])
  })

  it('marks exactly the web-sourced images as needing clearing, each with an owner', () => {
    const pending = records
      .filter((r) => r.rights === 'needs-clearing')
      .map((r) => r.key)
      .sort()
    expect(pending).toEqual([
      'brt-escalators.jpg',
      'brt-station-night.jpg',
      'fc-hospital.jpg',
      'haval-showroom.jpg',
      'ikd-peshawar.jpg',
      'mataltan-hydro.jpg',
      'saif-star-tower.jpg',
    ])
    expect(records.filter((r) => r.rights === 'needs-clearing' && !r.clearingOwner)).toEqual([])
    const kkia = records.find((r) => r.key === 'kkia-riyadh-aerial.jpg')
    expect(kkia).toMatchObject({ rights: 'public-domain' })
    expect(kkia?.credit).toMatch(/Wikimedia/)
  })

  it('removes the duplicates the prototype carries', () => {
    const aliases = Object.fromEntries(records.flatMap((r) => r.aliases.map((a) => [a, r.key])))
    expect(aliases['hosp/cems-energy-dark.png']).toBe('cems-energy-dark.png')
    expect(Object.keys(aliases).some((a) => a.endsWith('florid-day.jpg'))).toBe(true)
  })

  it('keeps the Hospitality first view inside 3 MB', () => {
    const bytes = hospitalityFirstView(records).reduce((sum, r) => sum + r.bytes, 0)
    expect(bytes).toBeLessThanOrEqual(HOSPITALITY_FIRST_VIEW_BUDGET)
  })

  it('has an optimised file on disk for each record when the images were generated', () => {
    const dir = path.join(ROOT, 'scripts/out/images')
    if (!fs.existsSync(dir)) return
    for (const r of records)
      expect(fs.existsSync(path.join(dir, r.filename)), r.filename).toBe(true)
  })

  it('does not set an override for a file that does not exist', () => {
    const covered = new Set(records.flatMap((r) => [r.key, ...r.aliases]))
    expect(Object.keys(MEDIA_OVERRIDES).filter((k) => !covered.has(k))).toEqual([])
  })
})

describe('media collection sizes', () => {
  const sizes =
    (Media.upload as { imageSizes?: { name: string; formatOptions?: { format: string } }[] })
      .imageSizes ?? []

  it('offers WebP sizes, AVIF twins and a JPEG link-preview size', () => {
    const format = (name: string) => sizes.find((s) => s.name === name)?.formatOptions?.format
    for (const name of ['thumbnail', 'small', 'medium', 'large', 'xlarge'])
      expect(format(name)).toBe('webp')
    for (const name of ['smallAvif', 'mediumAvif', 'largeAvif', 'xlargeAvif'])
      expect(format(name)).toBe('avif')
    expect(format('og')).toBe('jpeg')
  })
})
