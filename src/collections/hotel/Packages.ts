import type { CollectionConfig } from 'payload'

import { iconField } from '@/fields/icon'

import { orderField, publicListAccess } from '../shared'

export const Packages: CollectionConfig = {
  slug: 'packages',
  access: publicListAccess,
  admin: {
    group: 'Hotel',
    useAsTitle: 'name',
    defaultColumns: ['name', 'enquire', 'order'],
    description: 'Stay packages by type of guest. There are no prices: guests enquire.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'For example "Corporate retreats".' },
    },
    { name: 'summary', type: 'textarea', label: 'Summary' },
    iconField('hospitality', { required: false }),
    {
      name: 'bullets',
      type: 'array',
      label: 'What is included',
      admin: { description: 'Usually four short points.' },
      fields: [{ name: 'text', type: 'text', required: true, label: 'Point' }],
    },
    {
      name: 'enquire',
      type: 'checkbox',
      label: 'Show an "Enquire" button',
      defaultValue: true,
      admin: { description: 'Opens the enquiry form with this package filled in.' },
    },
    orderField(),
  ],
}
