import type { CollectionConfig } from 'payload'

import { iconField } from '@/fields/icon'

import { orderField, publicListAccess } from '../shared'

export const EnvironmentItems: CollectionConfig = {
  slug: 'environment-items',
  labels: { singular: 'Controlled environment item', plural: 'Controlled environment items' },
  access: publicListAccess,
  admin: {
    group: 'Poultry',
    useAsTitle: 'title',
    defaultColumns: ['title', 'icon', 'order'],
    description:
      'What is controlled inside the sheds: temperature, fresh air, humidity, light, feed and water.',
  },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Title' },
    { name: 'text', type: 'textarea', required: true, label: 'Explanation' },
    iconField('environment'),
    orderField(),
  ],
}
