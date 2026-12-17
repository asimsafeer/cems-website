import { type MediaView, businessView, mediaView, populated } from './shared'

type Maybe<T> = T | null | undefined

/** Trimmed text; empty string for missing values. */
export const text = (value: Maybe<string>): string => value?.trim() ?? ''

/** The non-empty `text` of each row. */
export const list = (rows: Maybe<{ text?: Maybe<string> }[]>): string[] =>
  (rows ?? []).map((row) => text(row.text)).filter(Boolean)

/**
 * Whether a photo that still needs its rights cleared may show. Never on the live site; yes in
 * draft mode, on a preview deploy and in local development.
 */
export const unclearedAllowed = (draft: boolean): boolean =>
  draft || process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV !== 'production'

/**
 * Whether an image may be shown. An image still marked "needs clearing" is blocked on the live site;
 * on a preview or in draft mode it shows, and the server prints a warning so it is not forgotten.
 */
export function mayShow(media: MediaView | null, allowUnclear: boolean, where: string): boolean {
  if (!media) return false
  if (media.rights !== 'needs-clearing') return true
  if (!allowUnclear) return false
  console.warn(`Image ${media.url} (${where}) still needs its rights cleared.`)
  return true
}

const INITIAL_SKIP = new Set(['engr', 'dr', 'ms', 'mr', 'mrs'])
/** Letters for a gear avatar: first and last name, skipping titles ("Dr Inam" gives "I"). */
export function initials(name: string): string {
  const parts = name.split(/\s+/).filter((part) => part && !INITIAL_SKIP.has(part.toLowerCase()))
  const letters = (parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts).map(
    (part) => part?.[0] ?? '',
  )
  return letters.join('').toUpperCase() || name.slice(0, 1).toUpperCase()
}

/** A card for another business. Only what the card shows: nothing else leaves the server. */
export type OtherBusiness = {
  id: number
  slug: string
  name: string
  href: string
  logoOnDark: MediaView | null
  subtitle: string
}

/** The other businesses, from the businesses list. The text is the menu subtitle, which is neutral. */
export function buildOthers(docs: readonly unknown[], selfId: number): OtherBusiness[] {
  return docs
    .filter((doc) => (doc as { id?: number }).id !== selfId)
    .map((doc): OtherBusiness | null => {
      const view = businessView(doc)
      return view
        ? {
            id: view.id,
            slug: view.slug,
            name: view.name,
            href: view.href,
            logoOnDark: view.logoOnDark,
            subtitle: text((doc as { navSubtitle?: Maybe<string> }).navSubtitle),
          }
        : null
    })
    .filter((v): v is OtherBusiness => v !== null)
}

export type PersonView = {
  id: number
  name: string
  title: string
  bio: string
  initials: string
  photo: MediaView | null
  isHead: boolean
}

/** A person card. The photo needs the person's recorded consent. */
export function buildPerson(
  value: unknown,
  isHead: boolean,
  show: (media: unknown, where: string) => MediaView | null,
): PersonView | null {
  const p = populated<{
    id: number
    name: string
    title?: Maybe<string>
    bio?: Maybe<string>
    photo?: unknown
    consentToPublish?: Maybe<boolean>
  }>(value)
  if (!p) return null
  return {
    id: p.id,
    name: p.name,
    title: text(p.title),
    bio: text(p.bio),
    initials: initials(p.name),
    photo: p.consentToPublish ? show(p.photo, `person ${p.name}`) : null,
    isHead,
  }
}

export type SectionCopy = {
  eyebrow: string
  heading: string
  lead: string
  paragraphs: string[]
  images: { image: MediaView; caption: string }[]
}

type SectionRow = {
  key: string
  eyebrow?: Maybe<string>
  heading?: Maybe<string>
  lead?: Maybe<string>
  paragraphs?: Maybe<{ text?: Maybe<string> }[]>
  images?: Maybe<{ image?: unknown; caption?: Maybe<string> }[]>
}

/** The text and photos of one page section (Hospitality and Poultry store them in one keyed list). */
export function sectionByKey(
  rows: Maybe<readonly SectionRow[]>,
  key: string,
  show: (media: unknown, where: string) => MediaView | null,
  fill: (value: string) => string = (value) => value,
): SectionCopy {
  const row = (rows ?? []).find((r) => r.key === key)
  return {
    eyebrow: fill(text(row?.eyebrow)),
    heading: fill(text(row?.heading)),
    lead: fill(text(row?.lead)),
    paragraphs: list(row?.paragraphs).map(fill),
    images: (row?.images ?? [])
      .map((entry) => {
        const image = show(entry.image, `${key} photo`)
        return image ? { image, caption: text(entry.caption) } : null
      })
      .filter((v): v is { image: MediaView; caption: string } => v !== null),
  }
}

export { mediaView }
