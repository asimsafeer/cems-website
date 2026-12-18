/**
 * Text matching for the project explorer. Everything is compared in one normal form: lower case,
 * no accents, single spaces. Nothing here ever builds a regular expression from user text, so
 * `(`, `[`, `.*` and `\` are just characters.
 */

/** Lower case, accents removed, whitespace collapsed and trimmed. */
export function normaliseText(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ''
  return String(value)
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** One searchable string for a project: every field a visitor may type a word from. */
export function buildSearchText(parts: readonly (string | number | null | undefined)[]): string {
  return parts
    .map(normaliseText)
    .filter((part) => part !== '')
    .join(' ')
}

/** The words of a query. Every word must be found (in any field), so "hayatabad solar" narrows. */
export function queryTerms(query: string): string[] {
  const normal = normaliseText(query)
  return normal === '' ? [] : normal.split(' ')
}
