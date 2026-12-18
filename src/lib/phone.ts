/** A `tel:` link from an E.164 number ("+923152006466"), or null when the number is not valid. */
export function telHref(e164: string | null | undefined): string | null {
  const value = (e164 ?? '').trim().replace(/^tel:/, '')
  return /^\+[1-9]\d{7,14}$/.test(value) ? `tel:${value}` : null
}
