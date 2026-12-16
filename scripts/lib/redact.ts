/**
 * Helpers for scripts/redact-pdf.ts: draft redactions of scanned work orders. A person always checks
 * the result (docs/redaction-checklist.md); this only does the mechanical part: finds the obvious text
 * (emails, phone numbers, reference numbers, the old CEMS address, listed names) in an OCR of each page,
 * paints black boxes over it and over any boxes given by hand, and rebuilds the page as one flat image,
 * so nothing is left underneath.
 */
import { PDFDocument } from 'pdf-lib'
import sharp from 'sharp'

export type Box = { x: number; y: number; w: number; h: number }
export type Word = { text: string; box: Box; line: string }

/** The words of a tesseract TSV (`tesseract page.png - tsv`), with their pixel boxes. */
export function parseTsv(tsv: string): Word[] {
  const words: Word[] = []
  for (const row of tsv.split('\n').slice(1)) {
    const c = row.split('\t')
    if (c.length < 12 || c[0] !== '5') continue
    const text = (c[11] ?? '').trim()
    // Low-confidence words are kept when they look like an email or address, which are the costliest to miss.
    if (!text || (Number(c[10]) < 20 && !/@|\.(?:com|pk)\b|mail/i.test(text))) continue
    words.push({
      text,
      line: `${c[2]}.${c[3]}.${c[4]}`,
      box: { x: Number(c[6]), y: Number(c[7]), w: Number(c[8]), h: Number(c[9]) },
    })
  }
  return words
}

export type AutoOptions = {
  /** People whose names must not appear (written as in the document). */
  names?: string[]
  /** Extra patterns: any word matching one is covered. */
  words?: RegExp[]
  /** A line containing one of these is covered whole (for example an old address). */
  lines?: RegExp[]
}

export type Category = 'email' | 'phone' | 'reference' | 'name' | 'address' | 'other'
export type Found = { category: Category; box: Box }

const EMAIL = /@|\.com$|^e-?mail:?$/i
const PHONE = /^\+?\d[\d-]{6,}[.,]?$/
const REFERENCE = /^(?:PAKIS|LFA|SRV)\b|^2025-00\d$|^LC\/CEMS/i

export function autoBoxes(words: Word[], options: AutoOptions = {}): Found[] {
  const found: Found[] = []
  const names = (options.names ?? []).map((n) => n.toLowerCase().split(/\s+/))
  const byLine = new Map<string, Word[]>()
  for (const word of words) byLine.set(word.line, [...(byLine.get(word.line) ?? []), word])

  for (const word of words) {
    if (/@|\.(?:com|pk|org)\b|yahoo|gmail|hotmail/i.test(word.text))
      found.push({ category: 'email', box: word.box })
    else if (PHONE.test(word.text)) found.push({ category: 'phone', box: word.box })
    else if (REFERENCE.test(word.text)) found.push({ category: 'reference', box: word.box })
    else if (options.words?.some((re) => re.test(word.text)))
      found.push({ category: 'other', box: word.box })
  }

  for (const line of byLine.values()) {
    const text = line.map((w) => w.text).join(' ')
    if (options.lines?.some((re) => re.test(text))) {
      for (const word of line) found.push({ category: 'address', box: word.box })
    }
    // Names: a run of consecutive words that spells one of the listed names.
    for (const name of names) {
      for (let i = 0; i + name.length <= line.length; i++) {
        const run = line.slice(i, i + name.length)
        if (
          run.every(
            (w, j) =>
              w.text.toLowerCase().replace(/[^a-z]/g, '') ===
              (name[j] ?? '').replace(/[^a-z]/g, ''),
          )
        ) {
          for (const w of run) found.push({ category: 'name', box: w.box })
        }
      }
    }
  }
  return found
}

/** Words from two OCR passes of one page, without the ones that sit on top of each other. */
export function mergeWords(first: Word[], second: Word[]): Word[] {
  const overlaps = (a: Box, b: Box) =>
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  return [...first, ...second.filter((w) => !first.some((f) => overlaps(f.box, w.box)))]
}

/** `[x, y, width, height]` as fractions of the page, to pixel boxes. */
export function fromFractions(
  boxes: [number, number, number, number][],
  width: number,
  height: number,
): Box[] {
  return boxes.map(([x, y, w, h]) => ({
    x: Math.round(x * width),
    y: Math.round(y * height),
    w: Math.round(w * width),
    h: Math.round(h * height),
  }))
}

/** Paints each box solid black (a little larger, so edges of letters are covered) and flattens to JPEG. */
export async function burn(
  page: Buffer,
  boxes: Box[],
  pad = 3,
): Promise<{ jpeg: Buffer; width: number; height: number }> {
  const meta = await sharp(page).metadata()
  const width = meta.width ?? 0
  const height = meta.height ?? 0
  const overlays = boxes.map((b) => {
    const left = Math.max(0, b.x - pad)
    const top = Math.max(0, b.y - pad)
    return {
      input: {
        create: {
          width: Math.max(1, Math.min(width - left, b.w + 2 * pad)),
          height: Math.max(1, Math.min(height - top, b.h + 2 * pad)),
          channels: 3 as const,
          background: { r: 0, g: 0, b: 0 },
        },
      },
      left,
      top,
    }
  })
  const jpeg = await sharp(page)
    .flatten({ background: '#ffffff' })
    .composite(overlays)
    .jpeg({ quality: 72, mozjpeg: true })
    .toBuffer()
  return { jpeg, width, height }
}

/** A PDF of flat page images, with no metadata. `pages` may also be ready-made one-page PDFs (with a text layer). */
export async function mergePdfs(pagePdfs: Uint8Array[]): Promise<Uint8Array> {
  const out = await PDFDocument.create({ updateMetadata: false })
  for (const bytes of pagePdfs) {
    const doc = await PDFDocument.load(bytes, { updateMetadata: false })
    for (const page of await out.copyPages(doc, doc.getPageIndices())) out.addPage(page)
  }
  out.setTitle('')
  out.setAuthor('')
  out.setSubject('')
  out.setKeywords([])
  out.setCreator('')
  out.setProducer('')
  return out.save({ useObjectStreams: true })
}

/** One page image as a one-page PDF at the given resolution (no text layer). */
export async function imagePdf(
  jpeg: Buffer,
  width: number,
  height: number,
  dpi: number,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create({ updateMetadata: false })
  const image = await doc.embedJpg(jpeg)
  const page = doc.addPage([(width / dpi) * 72, (height / dpi) * 72])
  page.drawImage(image, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() })
  return doc.save()
}
