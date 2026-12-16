import { getIcon, type IconSet } from '@/icons/registry'

type IconProps = {
  set: IconSet
  /** Registry name chosen in the CMS, for example "solar". Unknown names render nothing. */
  name: string | null | undefined
  className?: string
  /** Accessible name. Omit for decorative icons (the default). */
  title?: string
}

/** Renders a registry icon. The markup is a committed constant from the registry, never user input. */
export function Icon({ set, name, className, title }: IconProps) {
  const icon = getIcon(set, name)
  if (!icon) return null
  const paint =
    icon.paint === 'fill'
      ? { fill: 'currentColor' }
      : icon.paint === 'stroke'
        ? { fill: 'none', stroke: 'currentColor', strokeWidth: 2 }
        : {}
  return (
    <svg
      viewBox={icon.viewBox}
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
      focusable="false"
      {...paint}
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  )
}
