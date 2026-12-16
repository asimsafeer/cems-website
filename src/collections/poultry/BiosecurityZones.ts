import type { CollectionConfig } from 'payload'

import { orderField, publicListAccess } from '../shared'

export const BiosecurityZones: CollectionConfig = {
  slug: 'biosecurity-zones',
  labels: { singular: 'Biosecurity zone', plural: 'Biosecurity zones' },
  access: publicListAccess,
  admin: {
    group: 'Poultry',
    useAsTitle: 'name',
    defaultColumns: ['name', 'order'],
    description:
      'The nested protection zones from the farm gate to inside the shed. Order them outside to inside.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Zone',
      admin: { description: 'For example "Farm gate".' },
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Headline',
      admin: { description: 'For example "Controlled entry to the farm".' },
    },
    { name: 'description', type: 'textarea', required: true, label: 'Description' },
    {
      name: 'checks',
      type: 'array',
      label: 'What we do here',
      admin: { description: 'Four or five short points.' },
      fields: [{ name: 'text', type: 'text', required: true, label: 'Point' }],
    },
    orderField(),
  ],
}
