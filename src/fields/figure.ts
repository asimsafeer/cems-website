import type { Field } from 'payload'

import { ruleText } from './ruleText'

/** Digits with optional thousands separators and one decimal part: 300, 5.2, 345,000. */
export const NUMERIC_PATTERN = /^\d{1,3}(?:,\d{3})+(?:\.\d+)?$|^\d+(?:\.\d+)?$/

type FigureOptions = {
  /** Field name prefix is not used; this only changes whether the label is required. */
  labelRequired?: boolean
}

/**
 * The shared "figure" shape used across the site: a big value, a unit suffix, a caption.
 * Value is the number as text (so 345,000 and 5.2 keep their formatting), suffix is "M+", " MW", "%".
 * Returns sibling fields; wrap them in a group or array row.
 */
export const figureFields = ({ labelRequired = true }: FigureOptions = {}): Field[] => [
  {
    type: 'row',
    fields: [
      ruleText({
        name: 'value',
        label: 'Number',
        required: true,
        admin: { width: '30%', description: 'Digits only, for example 5.2 or 345,000.' },
        validate: (value: string | null | undefined) =>
          !value || NUMERIC_PATTERN.test(value.trim())
            ? true
            : 'Use digits only (commas and one decimal point allowed). Put units in "Unit".',
      }),
      ruleText({
        name: 'suffix',
        label: 'Unit',
        admin: { width: '20%', description: 'For example M+, MW, % or t CO2.' },
      }),
      ruleText({
        name: 'label',
        label: 'Caption',
        required: labelRequired,
        admin: { width: '50%', description: 'For example "of solar for health and education".' },
      }),
    ],
  },
]

/** Key of a figure in the Stats global, checked on save so a page can never point at a missing figure. */
const validateOptionalStatKey = async (
  value: string | null | undefined,
  {
    req,
  }: { req: { payload: { findGlobal: (args: Record<string, unknown>) => Promise<unknown> } } },
): Promise<true | string> => {
  if (!value) return true
  const stats = (await req.payload.findGlobal({
    slug: 'stats',
    depth: 0,
    overrideAccess: true,
    req,
  })) as { items?: { key?: string }[] }
  return (stats.items ?? []).some((item) => item.key === value)
    ? true
    : `No figure with the key "${value}" in Settings, Figures.`
}

/**
 * A figure on a business page: either typed here, or taken from the Stats global by key so a number
 * that appears on several pages (the BRT journeys, for example) is edited once. When a key is set the
 * number, unit and caption are optional here; a caption typed here overrides the stored one.
 * `computed` rows (totals worked out from the data) also need no typed number.
 */
export const businessFigureFields = ({ labelRequired = true }: FigureOptions = {}): Field[] => [
  {
    type: 'row',
    fields: [
      {
        name: 'stat',
        type: 'text',
        label: 'Figure key (optional)',
        custom: { ruleExempt: 'identifier' },
        validate: validateOptionalStatKey as never,
        admin: {
          width: '20%',
          description: 'Takes the number from Settings, Figures. Leave empty to type it.',
        },
      },
      ruleText({
        name: 'value',
        label: 'Number',
        admin: { width: '20%', description: 'Digits only, for example 5.2 or 345,000.' },
        validate: ((
          value: string | null | undefined,
          { siblingData }: { siblingData?: unknown },
        ) => {
          const sibling = (siblingData ?? {}) as { stat?: string; source?: string }
          if (sibling.stat || (sibling.source && sibling.source !== 'typed')) return true
          if (!value?.trim()) return 'Type a number or pick a figure key.'
          return NUMERIC_PATTERN.test(value.trim())
            ? true
            : 'Use digits only (commas and one decimal point allowed). Put units in "Unit".'
        }) as never,
      }),
      ruleText({
        name: 'suffix',
        label: 'Unit',
        admin: { width: '20%', description: 'For example M+, MW, % or t CO2.' },
      }),
      ruleText({
        name: 'label',
        label: 'Caption',
        admin: { width: '40%', description: 'For example "of solar for health and education".' },
        validate: ((
          value: string | null | undefined,
          { siblingData }: { siblingData?: unknown },
        ) => {
          const sibling = (siblingData ?? {}) as { stat?: string }
          if (!labelRequired || sibling.stat) return true
          return value?.trim() ? true : 'Write a caption.'
        }) as never,
      }),
    ],
  },
]
