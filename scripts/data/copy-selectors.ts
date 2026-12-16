/**
 * The documented selector list for hard-coded copy in the prototype (phase 3, task 1).
 *
 * `scripts/lib/copy.ts` first harvests every `header#top`, `section[id]` and footer generically
 * (eyebrow, heading, lead, paragraphs, sub-headings, list items, buttons, links). The entries here
 * add single elements that pattern does not capture. A required entry (no `optional`) that matches
 * nothing stops the extractor, so a changed prototype cannot silently lose copy.
 *
 * Copy that the page's JavaScript writes (for example the "installed at our own sites" totals) is
 * read separately from the script's assignments and lands under `script` in copy.json.
 */
export type CopySelector = {
  key: string
  selector: string
  /** `text` (default), `html` (inner HTML, whitespace collapsed), `href` or `attr:<name>`. */
  read?: 'text' | 'html' | 'href' | `attr:${string}`
  /** Read every match into an array instead of the first one. */
  all?: boolean
  optional?: boolean
}

/** Every page: the page heading with its line break, so the CMS can hold two lines. */
const everyPage: CopySelector[] = [{ key: 'h1Html', selector: 'h1', read: 'html' }]

export const COPY_SELECTORS: Record<string, CopySelector[]> = {
  'index.html': [...everyPage],
  'about.html': [...everyPage],
  'team.html': [...everyPage],
  'energy.html': [...everyPage],
  'mep.html': [...everyPage],
  'om.html': [...everyPage],
  'hospitality.html': [...everyPage],
  'poultry.html': [...everyPage],
  'projects.html': [...everyPage],
  'contact.html': [
    ...everyPage,
    { key: 'faqQuestions', selector: '.faq details > summary', all: true },
    { key: 'faqAnswersHtml', selector: '.faq details > p', all: true, read: 'html' },
    { key: 'faqOpenByDefault', selector: '.faq details[open] > summary' },
  ],
}
