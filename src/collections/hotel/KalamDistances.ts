import type { CollectionConfig } from 'payload'

import { orderField, publicListAccess } from '../shared'

export const KalamDistances: CollectionConfig = {
  slug: 'kalam-distances',
  labels: { singular: 'Kalam distance', plural: 'Kalam distances' },
  access: publicListAccess,
  admin: {
    group: 'Hotel',
    useAsTitle: 'place',
    defaultColumns: ['place', 'km', 'minutes', 'order'],
    description:
      'How far each place is from the hotel by road. The source of the distances is set on the hospitality business page.',
  },
  defaultSort: 'km',
  fields: [
    { name: 'place', type: 'text', required: true, label: 'Place' },
    {
      type: 'row',
      fields: [
        {
          name: 'km',
          type: 'number',
          required: true,
          min: 0,
          label: 'Distance (km)',
          admin: { width: '50%', step: 0.1 },
        },
        {
          name: 'minutes',
          type: 'number',
          required: true,
          min: 0,
          label: 'Drive time (minutes)',
          admin: { width: '50%', step: 1 },
        },
      ],
    },
    orderField(),
  ],
}
