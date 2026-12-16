import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { internalNotesField, orderField, publicListAccess } from './shared'

export const Clients = withCollectionHooks<CollectionConfig>({
  slug: 'clients',
  access: publicListAccess,
  admin: {
    group: 'Projects and documents',
    useAsTitle: 'name',
    defaultColumns: ['name', 'showInBanner', 'wordmarkOnly', 'order'],
    listSearchableFields: ['name'],
    description:
      'Clients and partners. Only clients with "Show in the logo banner" ticked appear on the site, and only after CEMS has given permission.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'For example "UNHCR".' },
    },
    mediaField({
      name: 'logo',
      label: 'Logo',
      description: 'Leave empty for a name-only (wordmark) tile.',
    }),
    {
      type: 'row',
      fields: [
        {
          name: 'wordmarkOnly',
          type: 'checkbox',
          label: 'Name only (no logo)',
          defaultValue: false,
          admin: { width: '33%' },
        },
        {
          name: 'wide',
          type: 'checkbox',
          label: 'Wide logo',
          defaultValue: false,
          admin: { width: '33%', description: 'Gives a wide logo a wider tile.' },
        },
        {
          name: 'showInBanner',
          type: 'checkbox',
          label: 'Show in the logo banner',
          defaultValue: false,
          admin: { width: '33%', description: 'Tick only when the client has given permission.' },
        },
      ],
    },
    {
      name: 'fullName',
      type: 'text',
      label: 'Full legal name (optional)',
      admin: { description: 'Used where the short name is not enough, for example in alt text.' },
    },
    orderField(),
    internalNotesField(),
  ],
})
