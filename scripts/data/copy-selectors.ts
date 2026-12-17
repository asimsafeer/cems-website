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
  /**
   * `text` (default), `html` (inner HTML, whitespace collapsed), `href`, `attr:<name>`, or `parts`
   * (the text of each child element joined with " | ", for a bold label followed by a sentence).
   */
  read?: 'text' | 'html' | 'href' | 'parts' | `attr:${string}`
  /** Read every match into an array instead of the first one. */
  all?: boolean
  optional?: boolean
}

/** Every page: the page heading with its line break, so the CMS can hold two lines. */
const everyPage: CopySelector[] = [{ key: 'h1Html', selector: 'h1', read: 'html' }]

/** The pill row under the header of a business page: link text and the section each pill goes to. */
const businessPills: CopySelector[] = [
  { key: 'subnavLabels', selector: '#subnav a', all: true },
  { key: 'subnavTargets', selector: '#subnav a', read: 'href', all: true },
]

export const COPY_SELECTORS: Record<string, CopySelector[]> = {
  'index.html': [...everyPage],
  'about.html': [...everyPage],
  'team.html': [...everyPage],
  'energy.html': [...everyPage, ...businessPills],
  'mep.html': [...everyPage, ...businessPills],
  'om.html': [...everyPage, ...businessPills],
  'hospitality.html': [
    ...everyPage,
    { key: 'heroImages', selector: 'header#top img', read: 'attr:src', all: true },
    { key: 'aim', selector: '#story .vision span' },
    { key: 'address', selector: 'a.vc[href*="google.com/maps"] span' },
    { key: 'mapsUrl', selector: 'a.vc[href*="google.com/maps"]', read: 'href' },
    { key: 'solarBullets', selector: '#power ul.tick li', all: true },
  ],
  'poultry.html': [
    ...everyPage,
    { key: 'heroImages', selector: 'header#top .hpics img', read: 'attr:src', all: true },
    { key: 'betweenFlocks', selector: '.steps4 > div', read: 'parts', all: true },
    { key: 'pillars', selector: '#approach .pil', read: 'parts', all: true },
  ],
  'projects.html': [...everyPage],
  'contact.html': [
    ...everyPage,
    { key: 'quickLabels', selector: 'a.qc small', all: true },
    { key: 'faqQuestions', selector: '.faq details > summary', all: true },
    { key: 'faqAnswersHtml', selector: '.faq details > p', all: true, read: 'html' },
    { key: 'faqOpenByDefault', selector: '.faq details[open] > summary' },
  ],
}
