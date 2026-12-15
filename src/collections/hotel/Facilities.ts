import type { CollectionConfig } from 'payload'

import { iconField } from '@/fields/icon'

import { orderField, publicListAccess } from '../shared'

export const Facilities: CollectionConfig = {
  slug: 'facilities',
  access: publicListAccess,
  admin: {
    group: 'Hotel',
    useAsTitle: 'name',
    defaultColumns: ['name', 'caption', 'icon', 'order'],
    description: 'What the hotel offers, for example hot water, Wi-Fi and breakfast.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'For example "Free Wi-Fi".' },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Small print',
      admin: { description: 'For example "Throughout the hotel".' },
    },
    iconField('hospitality'),
    orderField(),
  ],
}
