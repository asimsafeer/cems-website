import type { CollectionConfig } from 'payload'

import { publicListAccess } from './shared'

export const Issuers: CollectionConfig = {
  slug: 'issuers',
  labels: { singular: 'Recognition issuer', plural: 'Recognition issuers' },
  access: publicListAccess,
  admin: {
    group: 'Pages',
    useAsTitle: 'label',
    defaultColumns: ['label', 'key'],
    description:
      'Who gave an award or certificate, for example TransPeshawar or UNHCR. Used for the filter on the Home page.',
  },
  defaultSort: 'label',
  fields: [
    {
      name: 'label',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'Shown on the filter button and on each card, for example "UNHCR".' },
    },
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      label: 'Short key',
      custom: { ruleExempt: 'identifier' },
      validate: (value: string | null | undefined) =>
        value && /^[a-z0-9-]+$/.test(value)
          ? true
          : 'Lowercase letters, digits and dashes only, for example "unhcr".',
      admin: {
        description:
          'Lowercase, no spaces, for example "unhcr". Never changes once recognitions use it.',
      },
    },
  ],
}
