import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { orderField, publicListAccess } from '../shared'

export const Farms = withCollectionHooks<CollectionConfig>({
  slug: 'farms',
  access: publicListAccess,
  admin: {
    group: 'Poultry',
    useAsTitle: 'name',
    defaultColumns: ['name', 'place', 'sheds', 'birdsPerFlock', 'solarKw'],
    description:
      'CEMS poultry farms. The totals on the poultry page (sheds, birds, solar) are added up from these records.',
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
          admin: { width: '40%', description: 'For example "Naguman".' },
        },
        {
          name: 'tag',
          type: 'text',
          label: 'Tag',
          admin: { width: '30%', description: 'For example "Since 2021".' },
        },
        { name: 'place', type: 'text', label: 'Place', admin: { width: '30%' } },
      ],
    },
    mediaField({ name: 'image', label: 'Photo', required: true }),
    {
      type: 'row',
      fields: [
        {
          name: 'sheds',
          type: 'number',
          required: true,
          min: 0,
          label: 'Sheds',
          admin: { width: '25%', step: 1 },
        },
        {
          name: 'shedSizeFt',
          type: 'text',
          label: 'Shed size',
          admin: { width: '25%', description: 'For example "400 x 50 ft".' },
        },
        {
          name: 'birdsPerFlock',
          type: 'number',
          required: true,
          min: 0,
          label: 'Birds per flock',
          admin: { width: '25%', step: 1 },
        },
        {
          name: 'flocksPerYear',
          type: 'number',
          required: true,
          min: 0,
          label: 'Flocks a year',
          admin: { width: '25%', step: 1 },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'solarKw',
          type: 'number',
          min: 0,
          label: 'Solar (kW)',
          admin: { width: '30%', step: 0.1 },
        },
        {
          name: 'solarNote',
          type: 'text',
          label: 'Solar detail',
          admin: { width: '70%', description: 'For example "42 kW on-grid and 6 kW hybrid".' },
        },
      ],
    },
    {
      name: 'since',
      type: 'number',
      min: 2000,
      max: 2100,
      label: 'Operating since (year)',
      admin: { step: 1 },
    },
    { name: 'description', type: 'textarea', label: 'Description' },
    {
      name: 'milestone',
      type: 'text',
      label: 'Timeline line',
      admin: {
        description:
          'Shown on the timeline under the year this farm started, for example "CEMS begins operating four controlled sheds at Naguman."',
      },
    },
    orderField(),
  ],
})
