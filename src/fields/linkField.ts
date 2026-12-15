import type { Field } from 'payload'

import { safeHref } from '@/lib/href'

/** A site path (/about), anchor (#top), mailto:, tel: or https:// link. Anything else is rejected. */
export const validateHref = (value: string | null | undefined): true | string => {
  if (!value) return true
  const trimmed = value.trim()
  if (trimmed === '#') return 'A bare # link goes nowhere. Link to a real page or section.'
  if (safeHref(trimmed) === trimmed) return true
  return 'Use a site path such as /about, or a full https:// address.'
}

/** Label + href pair for buttons and CTA bands. */
export const linkFields = ({ required = true }: { required?: boolean } = {}): Field[] => [
  {
    type: 'row',
    fields: [
      { name: 'label', type: 'text', label: 'Button text', required, admin: { width: '40%' } },
      {
        name: 'href',
        type: 'text',
        label: 'Link',
        required,
        validate: validateHref,
        admin: {
          width: '60%',
          description: 'A site path such as /contact, or a full https:// address.',
        },
      },
    ],
  },
]
