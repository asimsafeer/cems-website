import type { CollectionConfig } from 'payload'

import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { draftAccess, draftVersions, internalNotesField, orderField } from '../shared'

export const Reviews = withCollectionHooks<CollectionConfig>({
  slug: 'reviews',
  access: draftAccess,
  versions: draftVersions(),
  admin: {
    group: 'Hotel',
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', 'consentGiven', '_status'],
    listSearchableFields: ['name', 'quote'],
    description:
      'Guest reviews. Written consent from the guest is required before a review can be published.',
  },
  defaultSort: 'order',
  fields: [
    { name: 'quote', type: 'textarea', required: true, label: 'What the guest said' },
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Guest name',
          admin: { width: '50%' },
        },
        {
          name: 'role',
          type: 'text',
          label: 'Role or place',
          admin: { width: '50%', description: 'For example "Colonel" or "Lahore".' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'reviewDate',
          type: 'date',
          label: 'Date of review',
          admin: { width: '50%', date: { pickerAppearance: 'monthOnly' } },
        },
        {
          name: 'source',
          type: 'text',
          label: 'Source',
          admin: {
            width: '50%',
            description: 'For example "Google Reviews" or "Email to the hotel".',
          },
        },
      ],
    },
    {
      name: 'consentGiven',
      type: 'checkbox',
      label: 'The guest agreed to this review being published',
      defaultValue: false,
      validate: (value: boolean | null | undefined) =>
        value === true
          ? true
          : 'Written consent from the guest is required before publishing a review.',
      admin: { description: 'Tick only when you hold the guest’s written consent.' },
    },
    {
      name: 'consentNote',
      type: 'text',
      label: 'Where consent is recorded',
      admin: {
        condition: (_data, sibling) => sibling?.consentGiven === true,
        description: 'For example "WhatsApp, 3 Feb 2026".',
      },
    },
    orderField(),
    internalNotesField(),
  ],
})
