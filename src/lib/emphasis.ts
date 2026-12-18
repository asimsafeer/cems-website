export type EmphasisPart = { text: string; em: boolean }

/**
 * Splits text where an editor marked words with `*...*`, so the page can set them in italics:
 * "*controlled, biosecure* sheds." gives two parts. An unmatched asterisk stays as typed.
 */
export function splitEmphasis(value: string): EmphasisPart[] {
  const parts: EmphasisPart[] = []
  const pattern = /\*([^*]+)\*/g
  let last = 0
  for (const match of value.matchAll(pattern)) {
    const at = match.index ?? 0
    if (at > last) parts.push({ text: value.slice(last, at), em: false })
    parts.push({ text: match[1] ?? '', em: true })
    last = at + match[0].length
  }
  if (last < value.length) parts.push({ text: value.slice(last), em: false })
  return parts
}
