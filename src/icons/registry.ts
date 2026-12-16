import { ICON_SETS, type IconData } from './data.generated'

export type IconSet = keyof typeof ICON_SETS

export const ICON_SET_IDS = Object.keys(ICON_SETS) as IconSet[]

/** Number of icons each set must contain (checked by tests against the approved prototype). */
export const EXPECTED_COUNTS: Record<IconSet, number> = {
  om: 9,
  energy: 10,
  mep: 9,
  value: 5,
  environment: 6,
  hospitality: 16,
  social: 3,
}

export type ResolvedIcon = IconData & {
  viewBox: string
  /** Social icons are either solid or outlined; the rest carry their own paint. */
  paint?: 'fill' | 'stroke'
}

/** Names an editor can pick in one set, in display order. */
export function iconKeys(set: IconSet): string[] {
  return Object.keys(ICON_SETS[set].icons)
}

/** Options for a Payload select field. */
export function iconOptions(set: IconSet): { label: string; value: string }[] {
  const { icons } = ICON_SETS[set]
  return Object.entries(icons).map(([value, data]) => ({ value, label: data.label }))
}

/** The icon for a set and name, or null when the name is unknown (callers render nothing). */
export function getIcon(set: IconSet, name: string | null | undefined): ResolvedIcon | null {
  if (!name) return null
  const definition = ICON_SETS[set]
  const icon = (definition.icons as Record<string, IconData & { paint?: 'fill' | 'stroke' }>)[name]
  if (!icon) return null
  return { ...icon, viewBox: definition.viewBox }
}

/** The icon set a business uses for its services and "who we serve" cards. */
export const KIND_ICON_SET: Record<string, IconSet> = { energy: 'energy', mep: 'mep', om: 'om' }

/** Every key valid for any of the three standard businesses, with a combined label for shared keys. */
export function kindIconOptions(): { label: string; value: string }[] {
  const labels = new Map<string, string[]>()
  for (const set of ['energy', 'mep', 'om'] as const) {
    for (const { value, label } of iconOptions(set)) {
      const list = labels.get(value) ?? []
      if (!list.includes(label)) list.push(label)
      labels.set(value, list)
    }
  }
  return [...labels.entries()].map(([value, names]) => ({ value, label: names.join(' / ') }))
}
