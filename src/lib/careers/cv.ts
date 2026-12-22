import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'

/**
 * Rules for a CV upload. Pure, so every rule is unit tested. The browser sends the file straight
 * to private storage (a signed link), or, without scripts, posts it with the form; either way the
 * server checks it again before it is kept: size, type and the first bytes of the file.
 */

export const MAX_CV_BYTES = 5 * 1024 * 1024
export const CV_MIME = 'application/pdf'
/** Every CV is stored under this prefix, so a key from anywhere else is refused. */
export const CV_PREFIX = 'cv/'

const KEY = /^cv\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/

export const newCvKey = (random: () => string = randomUUID): string => `${CV_PREFIX}${random()}.pdf`
export const isCvKey = (value: unknown): value is string =>
  typeof value === 'string' && KEY.test(value)

/** A PDF starts with `%PDF-`. The extension and the declared type can say anything. */
export function looksLikePdf(head: Uint8Array): boolean {
  const magic = [0x25, 0x50, 0x44, 0x46, 0x2d]
  return head.length >= magic.length && magic.every((byte, index) => head[index] === byte)
}

/** Why a file cannot be accepted, or null when it can. The message is for the applicant. */
export function cvProblem(args: {
  size: number
  mimeType: string | null | undefined
  head: Uint8Array
}): string | null {
  if (!Number.isFinite(args.size) || args.size <= 0) return 'The file is empty.'
  if (args.size > MAX_CV_BYTES) return 'The file is larger than 5 MB.'
  if ((args.mimeType ?? '').toLowerCase().split(';')[0]?.trim() !== CV_MIME)
    return 'The file must be a PDF.'
  if (!looksLikePdf(args.head)) return 'The file does not look like a PDF.'
  return null
}

const sign = (secret: string, key: string) =>
  createHmac('sha256', secret).update(`cv:${key}`).digest('base64url')

/** Proves the server issued this key, so a form cannot point at any file in the bucket. */
export const signCvKey = (secret: string, key: string): string => sign(secret, key)

export function verifyCvKey(
  secret: string,
  key: string,
  token: string | null | undefined,
): boolean {
  if (!isCvKey(key) || !token) return false
  const expected = Buffer.from(sign(secret, key))
  const given = Buffer.from(token)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

/** A file name for the record: no path, no control characters, short. */
export function safeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? ''
  const clean = base.replace(/[\u0000-\u001f\u007f<>:"|?*]/g, '').trim()
  return (clean || 'cv.pdf').slice(0, 120)
}
