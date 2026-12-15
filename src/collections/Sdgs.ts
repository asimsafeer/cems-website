import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { hexColourField, orderField, publicListAccess } from './shared'

export const Sdgs = withCollectionHooks<CollectionConfig>({
  slug: 'sdgs',
  labels: { singular: 'Sustainable Development Goal', plural: 'Sustainable Development Goals' },
  access: publicListAccess,
  admin: {
    group: 'Pages',
    useAsTitle: 'name',
    defaultColumns: ['number', 'name', 'showOnHome', 'order'],
    description:
      'The UN goals CEMS contributes to. The Home page shows the ones marked "Show on Home"; About and the business pages explain how each one is met.',
  },
  defaultSort: 'number',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'number',
          type: 'number',
          required: true,
          unique: true,
          min: 1,
          max: 17,
          label: 'Goal number',
          admin: { width: '25%', step: 1 },
        },
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Goal name',
          admin: { width: '75%', description: 'For example "Affordable and clean energy".' },
        },
      ],
    },
    hexColourField('colour', 'Goal colour', true),
    mediaField({
      name: 'icon',
      label: 'Icon (SVG)',
      description: 'The official goal icon. Upload the SVG to Media first.',
    }),
    {
      name: 'showOnHome',
      type: 'checkbox',
      label: 'Show on Home',
      defaultValue: false,
    },
    orderField(),
  ],
})
