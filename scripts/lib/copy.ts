/**
 * Reads the hardcoded copy of a prototype page: hero text, section headings and leads, CTA bands,
 * button labels, hand-typed paragraphs and figures. Pure: gets a parsed document, returns data.
 *
 * Two parts, both documented in `scripts/data/copy-selectors.ts`:
 *  1. a generic harvest of every `header#top`, `section[id]` and the footer (eyebrow, heading,
 *     lead, paragraphs, sub-headings, buttons, links, figures), which covers the repeated layout;
 *  2. an explicit selector list for single elements that are not part of that pattern.
 * A selector that matches nothing is an error, so a changed prototype cannot silently drop copy.
 */
import type { CopySelector } from '../data/copy-selectors'

export type CopyLink = { text: string; href: string }
export type CopyFigure = { value: string; suffix: string; label: string }

export type CopySection = {
  id: string
  tag: string
  eyebrow?: string
  heading?: string
  lead?: string
  /** Plain paragraphs that are not the lead. */
  paragraphs: string[]
  subheadings: string[]
  /** `li` items outside JavaScript-filled containers (for example the mission list). */
  listItems: string[]
  buttons: CopyLink[]
  links: CopyLink[]
  /** `data-count` style counters and `.num`/`.fig` blocks with a label next to them. */
  figures: CopyFigure[]
}

const clean = (text: string | null | undefined): string => (text ?? '').replace(/\s+/g, ' ').trim()

const textOf = (el: Element | null): string | undefined => {
  const value = el ? clean(el.textContent) : ''
  return value || undefined
}

/** Inner HTML with whitespace collapsed; used for FAQ answers that carry links and emphasis. */
export const htmlOf = (el: Element): string => clean(el.innerHTML)

function linksIn(root: Element, selector: string): CopyLink[] {
  return Array.from(root.querySelectorAll(selector))
    .map((a) => ({ text: clean(a.textContent), href: a.getAttribute('href') ?? '' }))
    .filter((link) => link.text || link.href)
}

/** True when the element sits inside a container the prototype fills from JavaScript. */
const generated = (el: Element, root: Element): boolean => {
  for (
    let node: Element | null = el.parentElement;
    node && node !== root;
    node = node.parentElement
  ) {
    if (
      node.id &&
      /^(slides|bgrid|feat|rf|rwall|logos|sdgi|fgrid|steps|stepout|track|imp|tgrid|ogrid|ototal)$/.test(
        node.id,
      )
    )
      return true
  }
  return false
}

/** A section with no id is named after its aria-label ("CEMS in numbers" becomes "cems-in-numbers"). */
const idFromLabel = (label: string | null): string =>
  (label ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export function harvestSections(document: Document): CopySection[] {
  const roots = Array.from(
    document.querySelectorAll('header#top, header.hero, section, footer'),
  ).filter((el, index, all) => all.indexOf(el) === index)

  return roots.map((root) => {
    const own = (selector: string) =>
      Array.from(root.querySelectorAll(selector)).filter((el) => !generated(el, root))
    const heading = root.querySelector('h1, h2')
    const lead = own('p.lead')[0]
    return {
      id: root.id || idFromLabel(root.getAttribute('aria-label')) || root.tagName.toLowerCase(),
      tag: root.tagName.toLowerCase(),
      eyebrow: textOf(own('.eyebrow')[0] ?? null),
      heading: textOf(heading),
      lead: textOf(lead ?? null),
      paragraphs: own('p')
        .filter((p) => p !== lead && !p.classList.contains('eyebrow'))
        .map((p) => clean(p.textContent))
        .filter(Boolean),
      subheadings: own('h3, h4')
        .map((h) => clean(h.textContent))
        .filter(Boolean),
      listItems: own('li')
        .map((li) => clean(li.textContent))
        .filter(Boolean),
      buttons: linksIn(root, 'a.btn, a.button, button.btn, a[class*="btn"]'),
      links: linksIn(root, 'a[href]'),
      figures: own('.fig')
        .map((el) => {
          const counter = el.querySelector('.cnt')
          const value = clean(
            counter?.getAttribute('data-to') ?? counter?.textContent ?? el.textContent,
          )
          const suffix = el.querySelector('i')?.textContent ?? ''
          const label = clean(el.nextElementSibling?.textContent)
          return { value, suffix: suffix.replace(/\s+/g, ' ').trimEnd(), label }
        })
        .filter((f) => f.value),
    }
  })
}

export class MissingCopyError extends Error {
  constructor(page: string, key: string, selector: string) {
    super(`${page}: copy "${key}" matched nothing for selector ${selector}`)
  }
}

/** Explicit selectors: one entry per single element. Required entries throw when missing. */
export function harvestSelectors(
  page: string,
  document: Document,
  selectors: readonly CopySelector[],
): Record<string, string | string[] | CopyLink> {
  const out: Record<string, string | string[] | CopyLink> = {}
  for (const entry of selectors) {
    const found = Array.from(document.querySelectorAll(entry.selector))
    if (found.length === 0) {
      if (entry.optional) continue
      throw new MissingCopyError(page, entry.key, entry.selector)
    }
    const read = (el: Element): string => {
      if (entry.read === 'parts')
        return Array.from(el.children)
          .map((child) => clean(child.textContent))
          .join(' | ')
      if (entry.read === 'html') return htmlOf(el)
      if (entry.read === 'href') return el.getAttribute('href') ?? ''
      if (entry.read?.startsWith('attr:')) return el.getAttribute(entry.read.slice(5)) ?? ''
      return clean(el.textContent)
    }
    const [first] = found
    out[entry.key] = entry.all || !first ? found.map(read) : read(first)
  }
  return out
}
