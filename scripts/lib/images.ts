/**
 * Image helpers for scripts/optimise-images.ts. Pure functions over buffers, so tests can feed
 * small generated images.
 *
 * Rules (phase 3, task 5)
 *  - widest side of the width is 1600 px; smaller images are never enlarged;
 *  - photos become WebP (quality 78, lowered in steps while over 300 KB, except the hero);
 *  - logos and anything with transparency stay PNG, palette-optimised only when that is smaller;
 *  - all metadata is dropped (EXIF with GPS, colour profiles, thumbnails);
 *  - width and height are measured from the pixels, never taken from the prototype's markup.
 */
import sharp from 'sharp'

export const MAX_WIDTH = 1600
export const MAX_BYTES = 300 * 1024
export const WEBP_QUALITY = 78
/** Never go below this: lower looks visibly worse on photos of rooms and buildings. */
export const MIN_QUALITY = 58
export const AVIF_QUALITY = 55

export type Fingerprint = { width: number; height: number; pixels: Uint8Array }

/** A 24 by 24 grey thumbnail, enough to tell whether two files show the same picture. */
export async function fingerprint(input: Buffer): Promise<Fingerprint> {
  const image = sharp(input).rotate()
  const meta = await image.metadata()
  const { data } = await image
    .resize(24, 24, { fit: 'fill' })
    .flatten({ background: '#ffffff' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return {
    width: meta.autoOrient?.width ?? meta.width ?? 0,
    height: meta.autoOrient?.height ?? meta.height ?? 0,
    pixels: new Uint8Array(data),
  }
}

/** Mean absolute grey difference, 0 to 255. Re-encodes of one picture are under 2; different pictures are over 20. */
export function distance(a: Fingerprint, b: Fingerprint): number {
  let sum = 0
  for (let i = 0; i < a.pixels.length; i++) sum += Math.abs((a.pixels[i] ?? 0) - (b.pixels[i] ?? 0))
  return sum / a.pixels.length
}

export function sameImage(a: Fingerprint, b: Fingerprint): boolean {
  const ratioA = a.width / a.height
  const ratioB = b.width / b.height
  return Math.abs(ratioA / ratioB - 1) < 0.03 && distance(a, b) < 3
}

export type OptimisedImage = {
  /** The file to upload. */
  buffer: Buffer
  mime: 'image/webp' | 'image/png'
  extension: 'webp' | 'png'
  width: number
  height: number
  bytes: number
  quality: number | null
  /** Size of an AVIF at the same width, for the report; Payload builds its own AVIF sizes on upload. */
  avifBytes: number
}

async function measure(buffer: Buffer): Promise<{ width: number; height: number }> {
  const meta = await sharp(buffer).metadata()
  if (!meta.width || !meta.height) throw new Error('Could not read the size of an optimised image')
  return { width: meta.width, height: meta.height }
}

const base = (input: Buffer, width: number) =>
  sharp(input).rotate().resize({ width, withoutEnlargement: true })

/** A photo: WebP, lowered in quality then in width until it fits the budget (hero images are exempt). */
export async function optimisePhoto(
  input: Buffer,
  options: { hero?: boolean } = {},
): Promise<OptimisedImage> {
  let width = MAX_WIDTH
  let quality = WEBP_QUALITY
  let buffer = await base(input, width).webp({ quality, effort: 5 }).toBuffer()
  while (!options.hero && buffer.length > MAX_BYTES) {
    if (quality > MIN_QUALITY) quality -= 4
    else width = Math.round(width * 0.9)
    if (width < 800) break
    buffer = await base(input, width).webp({ quality, effort: 5 }).toBuffer()
  }
  const avif = await base(input, width).avif({ quality: AVIF_QUALITY, effort: 3 }).toBuffer()
  const { width: w, height: h } = await measure(buffer)
  return {
    buffer,
    mime: 'image/webp',
    extension: 'webp',
    width: w,
    height: h,
    bytes: buffer.length,
    quality,
    avifBytes: avif.length,
  }
}

/** A logo or any image with transparency: stays PNG, metadata stripped, palette form only if smaller. */
export async function optimiseLogo(input: Buffer): Promise<OptimisedImage> {
  const plain = await base(input, MAX_WIDTH).png({ compressionLevel: 9, effort: 8 }).toBuffer()
  const palette = await base(input, MAX_WIDTH)
    .png({ palette: true, quality: 92, compressionLevel: 9, effort: 8 })
    .toBuffer()
  const buffer = palette.length < plain.length * 0.95 ? palette : plain
  const avif = await base(input, MAX_WIDTH).avif({ quality: AVIF_QUALITY, effort: 3 }).toBuffer()
  const { width, height } = await measure(buffer)
  return {
    buffer,
    mime: 'image/png',
    extension: 'png',
    width,
    height,
    bytes: buffer.length,
    quality: null,
    avifBytes: avif.length,
  }
}

export type SvgCheck = { ok: true; width: number; height: number } | { ok: false; reason: string }

/** SVG icons are copied as they are, but must hold no script, event handler or external reference. */
export function checkSvg(svg: string): SvgCheck {
  if (/<script/i.test(svg)) return { ok: false, reason: 'contains <script>' }
  if (/\son[a-z]+\s*=/i.test(svg)) return { ok: false, reason: 'contains an event handler' }
  if (/<foreignObject/i.test(svg)) return { ok: false, reason: 'contains <foreignObject>' }
  if (/(?:href|src)\s*=\s*["']\s*(?:https?:)?\/\//i.test(svg)) {
    return { ok: false, reason: 'references an external file' }
  }
  const box = /viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(svg)
  if (!box) return { ok: false, reason: 'has no viewBox' }
  return { ok: true, width: Math.round(Number(box[1])), height: Math.round(Number(box[2])) }
}

/** File name used in the media library: the folder is kept as a prefix so two folders cannot clash. */
export function outputName(sourcePath: string, extension: string): string {
  return `${sourcePath.replace(/\.[^.]+$/, '').replaceAll('/', '-')}.${extension}`
}
