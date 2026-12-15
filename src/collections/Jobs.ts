import type { CollectionConfig } from 'payload'

import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { draftAccess, draftVersions, internalNotesField } from './shared'

export const Jobs = withCollectionHooks<CollectionConfig>({
  slug: 'jobs',
  labels: { singular: 'Job', plural: 'Jobs' },
  access: draftAccess,
  versions: draftVersions(),
  admin: {
    group: 'People',
    useAsTitle: 'title',
    defaultColumns: ['title', 'business', 'location', 'open', 'closes', '_status'],
    listSearchableFields: ['title', 'location'],
    description:
      'Open positions shown on the Careers page. Untick "Open" or let the closing date pass to hide a job.',
  },
  defaultSort: '-updatedAt',
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Job title' },
    {
      type: 'row',
      fields: [
        {
          name: 'business',
          type: 'relationship',
          relationTo: 'businesses',
          label: 'Business',
          admin: { width: '50%' },
        },
        {
          name: 'location',
          type: 'text',
          required: true,
          label: 'Location',
          admin: { width: '50%', description: 'For example "Peshawar".' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'full-time',
          options: [
            { label: 'Full time', value: 'full-time' },
            { label: 'Part time', value: 'part-time' },
            { label: 'Contract', value: 'contract' },
            { label: 'Internship', value: 'internship' },
          ],
          admin: { width: '34%' },
        },
        {
          name: 'open',
          type: 'checkbox',
          label: 'Open for applications',
          defaultValue: true,
          admin: { width: '33%' },
        },
        {
          name: 'closes',
          type: 'date',
          label: 'Closes on',
          admin: { width: '33%', date: { pickerAppearance: 'dayOnly' } },
        },
      ],
    },
    { name: 'description', type: 'richText', required: true, label: 'Description' },
    internalNotesField(),
  ],
})
