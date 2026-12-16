// @vitest-environment node
import sharp from 'sharp'
import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'

import {
  autoBoxes,
  burn,
  fromFractions,
  imagePdf,
  mergePdfs,
  mergeWords,
  parseTsv,
} from '../../scripts/lib/redact'

const tsv = (rows: [number, number, number, number, number, string, number?][]) =>
  [
    'level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext',
    ...rows.map(
      ([block, line, left, top, width, text, conf = 90]) =>
        `5\t1\t${block}\t1\t${line}\t1\t${left}\t${top}\t${width}\t10\t${conf}\t${text}`,
    ),
  ].join('\n')

describe('draft redaction helpers', () => {
  it('reads words and boxes from an OCR table, dropping empty and shaky words', () => {
    const words = parseTsv(
      tsv([
        [1, 1, 10, 20, 30, 'Hello'],
        [1, 1, 50, 20, 30, ''],
        [1, 2, 10, 40, 30, 'x', 5],
      ]),
    )
    expect(words.map((w) => w.text)).toEqual(['Hello'])
    expect(words[0]?.box).toEqual({ x: 10, y: 20, w: 30, h: 10 })
  })

  it('covers emails, phone numbers, reference numbers, listed names and the old address, and leaves the rest', () => {
    const words = parseTsv(
      tsv([
        [1, 1, 10, 10, 60, 'Ahmad'],
        [1, 1, 80, 10, 50, 'Talha,'],
        [1, 1, 140, 10, 40, 'Officer'],
        [1, 2, 10, 30, 90, 'lc_lalazar@yahoo.com'],
        [1, 3, 10, 50, 80, '0333-9125127,'],
        [1, 4, 10, 70, 120, 'PAKIS/LFA/SRV/23/001'],
        [1, 5, 10, 90, 40, 'TASK'],
        [1, 5, 60, 90, 60, '2025-001'],
        [2, 1, 10, 110, 40, 'Head'],
        [2, 1, 60, 110, 60, 'Office:'],
        [2, 1, 130, 110, 60, 'Yaseen'],
        [3, 1, 10, 150, 60, 'Shangla'],
      ]),
    )
    const found = autoBoxes(words, { names: ['Ahmad Talha'], lines: [/Head ?Office/i] })
    const categories = found.map((f) => f.category)
    expect(categories.filter((c) => c === 'name')).toHaveLength(2)
    expect(categories).toEqual(expect.arrayContaining(['email', 'phone', 'reference', 'address']))
    expect(categories.filter((c) => c === 'address')).toHaveLength(3)
    // Plain words stay uncovered.
    const covered = new Set(found.map((f) => f.box.y))
    expect(covered.has(150)).toBe(false) // "Shangla"
    expect(found.some((f) => f.box.x === 140 && f.box.y === 10)).toBe(false) // "Officer"
  })

  it('turns fractions of the page into pixel boxes', () => {
    expect(fromFractions([[0.1, 0.2, 0.5, 0.25]], 1000, 2000)).toEqual([
      { x: 100, y: 400, w: 500, h: 500 },
    ])
  })

  it('keeps words from the second OCR pass only where the first found nothing', () => {
    const a = parseTsv(tsv([[1, 1, 10, 10, 50, 'one']]))
    const b = parseTsv(
      tsv([
        [1, 1, 12, 11, 48, 'one'],
        [1, 2, 10, 60, 50, 'two'],
      ]),
    )
    expect(mergeWords(a, b).map((w) => w.text)).toEqual(['one', 'two'])
  })

  it('burns black into the boxes and nowhere else', async () => {
    const white = await sharp({
      create: { width: 200, height: 100, channels: 3, background: '#fff' },
    })
      .png()
      .toBuffer()
    const { jpeg, width, height } = await burn(white, [{ x: 50, y: 30, w: 40, h: 20 }])
    expect([width, height]).toEqual([200, 100])
    const { data, info } = await sharp(jpeg).raw().toBuffer({ resolveWithObject: true })
    const at = (x: number, y: number) => data[(y * info.width + x) * info.channels] ?? 0
    expect(at(70, 40)).toBeLessThan(30) // inside the box
    expect(at(10, 10)).toBeGreaterThan(225) // outside it
  })

  it('builds a PDF from flat images with no metadata', async () => {
    const white = await sharp({
      create: { width: 300, height: 400, channels: 3, background: '#fff' },
    })
      .jpeg()
      .toBuffer()
    const one = await imagePdf(white, 300, 400, 150)
    const merged = await mergePdfs([one, one])
    const doc = await PDFDocument.load(merged, { updateMetadata: false })
    expect(doc.getPageCount()).toBe(2)
    expect(doc.getTitle() ?? '').toBe('')
    expect(doc.getAuthor() ?? '').toBe('')
    expect(doc.getProducer() ?? '').toBe('')
  })
})
