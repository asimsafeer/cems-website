import type { SelectField } from 'payload'

import { iconOptions, type IconSet } from '@/icons/registry'

type IconFieldOptions = {
  name?: string
  label?: string
  required?: boolean
  description?: string
}

/** A select backed by the icon registry: editors pick an icon by name from one set. */
export const iconField = (
  set: IconSet,
  { name = 'icon', label = 'Icon', required = true, description }: IconFieldOptions = {},
): SelectField => ({
  name,
  type: 'select',
  label,
  required,
  options: iconOptions(set),
  admin: {
    description:
      description ?? 'Pick the icon by name. The set is fixed so the site stays consistent.',
  },
})
