import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { orderField, publicListAccess } from '../shared'

export const Experiences = withCollectionHooks<CollectionConfig>({
  slug: 'experiences',
  access: publicListAccess,
  admin: {
    group: 'Hotel',
    useAsTitle: 'name',
    defaultColumns: ['name', 'order'],
    description:
      'The tabs under "Experiences": for example Dining, Conference hall, Gardens and bonfires.',
  },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Tab name' },
    { name: 'description', type: 'textarea', required: true, label: 'Description' },
    {
      name: 'images',
      type: 'array',
      label: 'Images',
      fields: [mediaField({ name: 'image', label: 'Image', required: true })],
    },
    orderField(),
  ],
})
