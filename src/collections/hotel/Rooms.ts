import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { orderField, publicListAccess } from '../shared'

export const Rooms = withCollectionHooks<CollectionConfig>({
  slug: 'rooms',
  access: publicListAccess,
  admin: {
    group: 'Hotel',
    useAsTitle: 'name',
    defaultColumns: ['name', 'location', 'count', 'order'],
    listSearchableFields: ['name', 'location'],
    description: 'Room and hut types at Florid Hotel Kalam, shown in "Find your stay".',
  },
  defaultSort: 'order',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Name',
          admin: { width: '50%', description: 'For example "Deluxe room".' },
        },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          label: 'Key',
          custom: { ruleExempt: 'identifier' },
          validate: (value: string | null | undefined) =>
            value && /^[a-z0-9-]+$/.test(value)
              ? true
              : 'Lowercase letters, digits and dashes only.',
          admin: { width: '25%' },
        },
        {
          name: 'count',
          type: 'number',
          min: 0,
          label: 'How many',
          admin: { width: '12%', step: 1, description: 'Leave empty until known.' },
        },
        {
          name: 'kind',
          type: 'select',
          required: true,
          defaultValue: 'room',
          label: 'Type',
          options: [
            { label: 'Room in the main building', value: 'room' },
            { label: 'Private hut', value: 'hut' },
          ],
          admin: { width: '13%', description: 'Used to add up rooms and huts.' },
        },
      ],
    },
    {
      name: 'location',
      type: 'text',
      label: 'Where in the hotel',
      admin: { description: 'For example "Main building, upper floor".' },
    },
    { name: 'strap', type: 'text', label: 'One-line summary' },
    { name: 'description', type: 'textarea', required: true, label: 'Description' },
    {
      name: 'highlights',
      type: 'array',
      label: 'Highlights',
      maxRows: 6,
      admin: { description: 'Short points, usually four.' },
      fields: [{ name: 'text', type: 'text', required: true, label: 'Highlight' }],
    },
    {
      name: 'idealFor',
      type: 'text',
      label: 'Ideal for',
      admin: { description: 'For example "Couples and small families".' },
    },
    {
      name: 'suitableFor',
      type: 'select',
      hasMany: true,
      label: 'Suitable for',
      options: [
        { label: 'Solo travellers', value: 'solo' },
        { label: 'Couples', value: 'couple' },
        { label: 'Families', value: 'family' },
        { label: 'Business', value: 'business' },
      ],
      admin: { description: 'Used by the "Who is travelling?" filter.' },
    },
    {
      name: 'photos',
      type: 'array',
      label: 'Photos',
      admin: { description: 'Any number. The first is the cover.' },
      fields: [mediaField({ name: 'photo', label: 'Photo', required: true })],
    },
    orderField(),
  ],
})
