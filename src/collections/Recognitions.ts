import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { draftAccess, draftVersions, orderField } from './shared'

export const Recognitions = withCollectionHooks<CollectionConfig>({
  slug: 'recognitions',
  access: draftAccess,
  versions: draftVersions(),
  admin: {
    group: 'Pages',
    useAsTitle: 'title',
    defaultColumns: ['title', 'issuer', 'period', '_status'],
    listSearchableFields: ['title', 'period'],
    description:
      'Awards, shields and certificates shown in the Recognition section on the Home page.',
  },
  defaultSort: 'sortDate',
  fields: [
    {
      name: 'issuer',
      type: 'relationship',
      relationTo: 'issuers',
      required: true,
      label: 'Given by',
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Title',
      admin: { description: 'For example "Performance Award".' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'period',
          type: 'text',
          required: true,
          label: 'Period as shown',
          admin: { width: '50%', description: 'For example "2023-24".' },
        },
        {
          name: 'sortDate',
          type: 'date',
          required: true,
          label: 'Sort date',
          admin: { width: '50%', date: { pickerAppearance: 'monthOnly' } },
        },
      ],
    },
    mediaField({
      name: 'image',
      label: 'Photo of the award',
      required: true,
      description: 'The image needs alt text and cleared rights in Media.',
    }),
    { name: 'description', type: 'textarea', label: 'Caption (optional)' },
    orderField(),
  ],
})
