/**
 * Phase 3, task 7: drafts redacted copies of the scanned work orders and certificates.
 *
 *   pnpm redact:pdf --in <file.pdf | folder> --out <folder> [--boxes boxes.json] [--no-ocr]
 *
 * For each page: render at 150 dpi, OCR it, cover emails, phone numbers, reference numbers, lines that
 * match the old CEMS address and any listed names, add boxes given by hand, burn the boxes into the
 * image, rebuild the PDF from flat images (nothing is left underneath), add a text layer back by OCR
 * of the redacted image (so the file is searchable and readable by screen readers), and drop all
 * metadata. Prints how many boxes each page got per category; it never prints what was covered.
 *
 * `boxes.json` (kept in the git-ignored reference/ folder, because it describes where sensitive items
 * sit):
 *   { "<file name>.pdf": { "names": ["Full Name"], "lines": ["Head ?Office"],
 *                          "pages": { "1": [[x, y, width, height]] } } }
 * with the manual boxes as fractions of the page (0 to 1) from the top left.
 *
 * The output is a DRAFT. A named reviewer checks every page, attaches it in the admin and ticks
 * "Redaction checked". Nothing is uploaded by this script.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { parseArgs } from 'node:util'

import {
  autoBoxes,
  burn,
  fromFractions,
  imagePdf,
  mergePdfs,
  mergeWords,
  parseTsv,
  type AutoOptions,
  type Box,
  type Category,
} from './lib/redact'

const DPI = 150
const { values } = parseArgs({
  options: {
    in: { type: 'string' },
    out: { type: 'string' },
    boxes: { type: 'string' },
    'no-ocr': { type: 'boolean', default: false },
  },
})
if (!values.in || !values.out)
  throw new Error(
    'Usage: pnpm redact:pdf --in <pdf or folder> --out <folder> [--boxes boxes.json] [--no-ocr]',
  )

type FileConfig = {
  names?: string[]
  lines?: string[]
  pages?: Record<string, [number, number, number, number][]>
}
const config: Record<string, FileConfig> = values.boxes
  ? JSON.parse(fs.readFileSync(values.boxes, 'utf8'))
  : {}

const run = (command: string, args: string[]) =>
  execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

async function redact(file: string, outDir: string) {
  const name = path.basename(file)
  const settings = config[name] ?? {}
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'redact-'))
  try {
    run('pdftoppm', ['-r', String(DPI), '-png', file, path.join(work, 'p')])
    const pages = fs
      .readdirSync(work)
      .filter((f) => f.endsWith('.png'))
      .sort()
    const pdfs: Uint8Array[] = []
    const report: string[] = []
    for (const [index, pageFile] of pages.entries()) {
      const png = fs.readFileSync(path.join(work, pageFile))
      const ocr = (image: string) =>
        mergeWords(
          parseTsv(run('tesseract', [image, '-', '--psm', '3', 'tsv'])),
          parseTsv(run('tesseract', [image, '-', '--psm', '11', 'tsv'])),
        )
      const options: AutoOptions = {
        names: settings.names,
        lines: (settings.lines ?? ['Head ?Office', 'Yaseen']).map((s) => new RegExp(s, 'i')),
      }
      const found = autoBoxes(ocr(path.join(work, pageFile)), options)
      const sharp = (await import('sharp')).default
      const meta = await sharp(png).metadata()
      const manual = fromFractions(
        settings.pages?.[String(index + 1)] ?? [],
        meta.width ?? 0,
        meta.height ?? 0,
      )
      const boxes: Box[] = [...found.map((f) => f.box), ...manual]
      const counts = found.reduce<Record<Category, number>>(
        (acc, f) => ({ ...acc, [f.category]: (acc[f.category] ?? 0) + 1 }),
        {} as Record<Category, number>,
      )
      report.push(
        `page ${index + 1}: ${
          Object.entries(counts)
            .map(([k, v]) => `${k} ${v}`)
            .join(', ') || 'no automatic matches'
        }${manual.length ? `, ${manual.length} by hand` : ''}`,
      )

      const { jpeg, width, height } = await burn(png, boxes)
      // Read the redacted page again: anything found now is still visible and needs a hand-drawn box.
      const checkPath = path.join(work, `check${index}.jpg`)
      fs.writeFileSync(checkPath, jpeg)
      const left = autoBoxes(ocr(checkPath), options).map((f) => f.category)
      if (left.length > 0)
        report.push(`  WARNING page ${index + 1} still shows: ${[...new Set(left)].join(', ')}`)
      if (values['no-ocr']) {
        pdfs.push(await imagePdf(jpeg, width, height, DPI))
      } else {
        const jpegPath = path.join(work, `r${index}.jpg`)
        fs.writeFileSync(jpegPath, jpeg)
        run('tesseract', [jpegPath, path.join(work, `r${index}`), '-l', 'eng', 'pdf'])
        pdfs.push(fs.readFileSync(path.join(work, `r${index}.pdf`)))
      }
    }
    const merged = await mergePdfs(pdfs)
    fs.mkdirSync(outDir, { recursive: true })
    fs.writeFileSync(path.join(outDir, name), merged)
    console.log(
      `${name}: ${(merged.length / 1024).toFixed(0)} KB${merged.length > 1024 * 1024 ? '  OVER 1 MB' : ''}\n  ${report.join('\n  ')}`,
    )
  } finally {
    fs.rmSync(work, { recursive: true, force: true })
  }
}

const input = path.resolve(values.in)
const files = fs.statSync(input).isDirectory()
  ? fs
      .readdirSync(input)
      .filter((f) => f.endsWith('.pdf'))
      .sort()
      .map((f) => path.join(input, f))
  : [input]
for (const file of files) await redact(file, path.resolve(values.out))
