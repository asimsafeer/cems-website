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
