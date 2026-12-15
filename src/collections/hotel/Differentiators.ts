import type { CollectionConfig } from 'payload'

import { iconField } from '@/fields/icon'

import { orderField, publicListAccess } from '../shared'

export const Differentiators: CollectionConfig = {
  slug: 'differentiators',
  labels: { singular: 'What makes Florid different', plural: 'What makes Florid different' },
  access: publicListAccess,
  admin: {
    group: 'Hotel',
    useAsTitle: 'title',
    defaultColumns: ['title', 'icon', 'order'],
    description: 'The six reasons guests choose Florid, shown near the top of the hotel page.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Title',
      admin: { description: 'For example "Powered by the sun".' },
    },
    { name: 'text', type: 'textarea', required: true, label: 'Text' },
    iconField('hospitality'),
    orderField(),
  ],
}
