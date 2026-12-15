import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { hexColourField, orderField, publicListAccess } from './shared'

export const Units = withCollectionHooks<CollectionConfig>({
  slug: 'units',
  access: publicListAccess,
  admin: {
    group: 'People',
    useAsTitle: 'name',
    defaultColumns: ['name', 'group', 'head', 'staffCount', 'order'],
    listSearchableFields: ['name', 'shortName'],
    description:
      'The eight units shown in the Team organogram: the five businesses and the company-wide functions. Unit size is the head plus named members plus the staff count.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'For example "Business Development and Marketing".' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'shortName',
          type: 'text',
          required: true,
          label: 'Short name',
          admin: { width: '34%', description: 'For example "BD".' },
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
          admin: { width: '33%' },
        },
        {
          name: 'group',
          type: 'select',
          required: true,
          defaultValue: 'biz',
          options: [
            { label: 'Business', value: 'biz' },
            { label: 'Company-wide function', value: 'corp' },
          ],
          admin: { width: '33%' },
        },
      ],
    },
    {
      name: 'business',
      type: 'relationship',
      relationTo: 'businesses',
      label: 'Business (for the five business units)',
      admin: {
        description: 'The unit shows that business’s logo.',
        condition: (_data, sibling) => sibling?.group === 'biz',
      },
    },
    mediaField({
      name: 'logo',
      label: 'Logo (optional)',
      description: 'For company-wide functions. Leave empty to use the gear avatar.',
    }),
    hexColourField('accentColour', 'Accent colour'),
    { name: 'description', type: 'textarea', label: 'Description' },
    {
      type: 'row',
      fields: [
        {
          name: 'head',
          type: 'relationship',
          relationTo: 'people',
          label: 'Head of unit',
          admin: { width: '50%' },
        },
        {
          name: 'headTitle',
          type: 'text',
          label: 'Head’s title in this unit',
          admin: { width: '50%', description: 'For example "Head of CEMS O&M".' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'staffCount',
          type: 'number',
          min: 0,
          label: 'Other staff (not named)',
          admin: {
            width: '50%',
            step: 1,
            description: 'People in the unit who are not listed individually.',
          },
        },
        {
          name: 'staffLabel',
          type: 'text',
          label: 'Label for those staff',
          admin: { width: '50%', description: 'For example "operators and technicians".' },
        },
      ],
    },
    orderField(),
  ],
})
