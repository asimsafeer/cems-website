'use client'

import type { SelectFieldClientComponent } from 'payload'

import { SelectField, useFormFields } from '@payloadcms/ui'

import { iconOptions, KIND_ICON_SET } from '@/icons/registry'

/**
 * Icon picker for a business's services and "who we serve" cards. The stored values cover all three
 * standard businesses, but the editor is only offered the icons for the business being edited.
 */
export const KindIconSelect: SelectFieldClientComponent = (props) => {
  const kind = useFormFields(([fields]) => fields.kind?.value) as string | undefined
  const set = kind ? KIND_ICON_SET[kind] : undefined
  const options = set ? iconOptions(set) : props.field.options
  return <SelectField {...props} field={{ ...props.field, options }} />
}
