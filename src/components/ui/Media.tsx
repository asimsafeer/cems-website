import Image from 'next/image'

type MediaRecord = {
  url?: string | null
  width?: number | null
  height?: number | null
  alt?: string | null
  /** Focal point in percent. The crop keeps it in view (object-position). */
  focal?: { x: number; y: number }
}

type Props = {
  media: MediaRecord | null | undefined
  /** Override the record's alt text. */
  alt?: string
  /** Mark purely decorative images explicitly. Everything else must have alt text. */
  decorative?: boolean
  sizes: string
  /** Only the hero image should set this. */
  priority?: boolean
  className?: string
}

/**
 * next/image wrapper for CMS media. It always passes the record's width and height (so the layout
 * never shifts) and refuses to render an image without alt text unless it is marked decorative.
 */
export function Media({
  media,
  alt,
  decorative = false,
  sizes,
  priority = false,
  className,
}: Props) {
  if (!media?.url || !media.width || !media.height) return null

  const text = decorative ? '' : (alt ?? media.alt ?? '').trim()
  if (!decorative && !text) {
    throw new Error(
      `Media: image ${media.url} has no alt text. Add alt text in the CMS or pass decorative.`,
    )
  }

  return (
    <Image
      alt={text}
      className={['media', className].filter(Boolean).join(' ')}
      fetchPriority={priority ? 'high' : undefined}
      height={media.height}
      priority={priority}
      sizes={sizes}
      src={media.url}
      style={media.focal ? { objectPosition: `${media.focal.x}% ${media.focal.y}%` } : undefined}
      width={media.width}
    />
  )
}
