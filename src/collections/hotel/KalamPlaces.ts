import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { orderField, publicListAccess } from '../shared'

export const KalamPlaces = withCollectionHooks<CollectionConfig>({
  slug: 'kalam-places',
  labels: { singular: 'Kalam place', plural: 'Kalam places' },
  access: publicListAccess,
  admin: {
    group: 'Hotel',
    useAsTitle: 'name',
    defaultColumns: ['name', 'order'],
    description: 'Places to visit near the hotel: lakes, forests, meadows.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'Check the spelling, for example "Mahodand Lake".' },
    },
    { name: 'description', type: 'textarea', label: 'Description' },
    mediaField({ name: 'image', label: 'Photo', required: true }),
    orderField(),
  ],
})
