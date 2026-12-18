import { safeHref } from '@/lib/href'

/** An image ready for the `Media` component. Built from a populated upload; null when it cannot be shown. */
export type MediaView = {
  url: string
  width: number
  height: number
  alt: string
  decorative: boolean
  /** Focal point in percent (0 to 100), for cropping with object-position. */
  focal?: { x: number; y: number }
  /** Credit line shown on the site, if the editor wrote one. */
  credit?: string
  /** Rights status from the Media record. */
  rights?: string
}

export type LinkView = { label: string; href: string }

export type SectionView = { eyebrow: string; heading: string; lead: string }

type Maybe<T> = T | null | undefined

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** The related document when it was populated (depth), otherwise null. */
export function populated<T extends object>(value: unknown): T | null {
  return isObject(value) ? (value as T) : null
}

export function mediaView(value: unknown): MediaView | null {
  if (!isObject(value)) return null
  const { url, width, height, alt, decorative, focalX, focalY, credit, rights } = value as {
    url?: Maybe<string>
    width?: Maybe<number>
    height?: Maybe<number>
    alt?: Maybe<string>
    decorative?: Maybe<boolean>
    focalX?: Maybe<number>
    focalY?: Maybe<number>
    credit?: Maybe<string>
    rights?: Maybe<string>
  }
  if (!url || !width || !height) return null
  return {
    url,
    width,
    height,
    alt: alt ?? '',
    decorative: Boolean(decorative),
    ...(typeof focalX === 'number' && typeof focalY === 'number'
      ? { focal: { x: focalX, y: focalY } }
      : {}),
    ...(credit ? { credit } : {}),
    ...(rights ? { rights } : {}),
  }
}

export function linkView(
  value: Maybe<{ label?: Maybe<string>; href?: Maybe<string> }>,
): LinkView | null {
  if (!value?.label || !value.href) return null
  return { label: value.label, href: safeHref(value.href) }
}

export function sectionView(
  value: Maybe<{ eyebrow?: Maybe<string>; heading?: Maybe<string>; lead?: Maybe<string> }>,
): SectionView {
  return { eyebrow: value?.eyebrow ?? '', heading: value?.heading ?? '', lead: value?.lead ?? '' }
}

export type SeoView = { title: string; description: string; image: MediaView | null }

export function seoView(
  value: Maybe<{ title?: Maybe<string>; description?: Maybe<string>; image?: unknown }>,
): SeoView {
  return {
    title: value?.title ?? '',
    description: value?.description ?? '',
    image: mediaView(value?.image),
  }
}

export type BusinessView = {
  id: number
  slug: string
  kind: string
  name: string
  shortName: string
  href: string
  /** The logo for light backgrounds (Energy: the dark-lettered one). */
  logo: MediaView | null
  /** The logo for dark backgrounds; falls back to the light one when only one exists. */
  logoOnDark: MediaView | null
  image: MediaView | null
  cardDescription: string
  aboutDescription: string
}

export function businessView(value: unknown): BusinessView | null {
  const b = populated<{
    id: number
    slug?: Maybe<string>
    kind: string
    name: string
    shortName: string
    logoLight?: unknown
    logoDark?: unknown
    cardImage?: unknown
    cardDescription?: Maybe<string>
    aboutDescription?: Maybe<string>
  }>(value)
  if (!b) return null
  // The address of a business is its kind (/businesses/energy), whatever the record's own slug says.
  const slug = b.kind
  const logo = mediaView(b.logoLight)
  return {
    id: b.id,
    slug,
    kind: b.kind,
    name: b.name,
    shortName: b.shortName,
    href: `/businesses/${slug}`,
    logo,
    logoOnDark: mediaView(b.logoDark) ?? logo,
    image: mediaView(b.cardImage),
    cardDescription: b.cardDescription ?? '',
    aboutDescription: b.aboutDescription ?? '',
  }
}

export type SdgView = {
  number: number
  name: string
  colour: string
  icon: MediaView | null
}

export function sdgView(value: unknown): SdgView | null {
  const s = populated<{ number: number; name: string; colour: string; icon?: unknown }>(value)
  if (!s) return null
  return { number: s.number, name: s.name, colour: s.colour, icon: mediaView(s.icon) }
}

export type ValueView = { icon: string; title: string; text: string; example: string }

/** Replace `{name}` tokens in editor text with values counted from data. Unknown tokens stay as typed. */
export function fillTokens(text: string, tokens: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in tokens ? String(tokens[key]) : match,
  )
}
