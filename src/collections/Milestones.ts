import type { CollectionConfig } from 'payload'

import { publicListAccess } from './shared'

export const Milestones: CollectionConfig = {
  slug: 'milestones',
  access: publicListAccess,
  admin: {
    group: 'Pages',
    useAsTitle: 'title',
    defaultColumns: ['year', 'title', 'business', 'major'],
    listSearchableFields: ['title', 'year'],
    description:
      'Moments in the CEMS story. Tick "Show on the About timeline" for the company timeline; a milestone with a business also appears on that business page.',
  },
  defaultSort: 'sortYear',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'year',
          type: 'text',
          required: true,
          label: 'Year as shown',
          admin: { width: '40%', description: 'Text, so ranges work: "2017" or "2023-24".' },
        },
        {
          name: 'sortYear',
          type: 'number',
          required: true,
          label: 'Sort year',
          min: 1990,
          max: 2100,
          admin: {
            width: '30%',
            step: 1,
            description: 'A single number for ordering, for example 2023.',
          },
        },
        {
          name: 'sortMonth',
          type: 'number',
          label: 'Sort month',
          min: 1,
          max: 12,
          admin: { width: '30%', step: 1, description: 'Optional. Orders items within one year.' },
        },
      ],
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Title',
      admin: { description: 'For example "First BRT contract".' },
    },
    { name: 'text', type: 'textarea', required: true, label: 'Description' },
    {
      name: 'tag',
      type: 'text',
      label: 'Label on the business journey (optional)',
      admin: {
        description:
          'A short pill shown with the milestone on a business page, for example "ISO 50001".',
      },
    },
    {
      name: 'business',
      type: 'relationship',
      relationTo: 'businesses',
      label: 'Business (optional)',
      admin: { description: 'Leave empty for a company-wide milestone.' },
    },
    {
      name: 'major',
      type: 'checkbox',
      label: 'Major milestone',
      defaultValue: false,
      admin: { description: 'Shown with extra emphasis on the timeline.' },
    },
    {
      name: 'contractsHeld',
      type: 'number',
      min: 0,
      label: 'Contracts held after this stop (O&M road, optional)',
      admin: {
        step: 1,
        description: 'For the O&M journey: how many of the three BRT contracts CEMS holds.',
      },
    },
    {
      name: 'showOnAbout',
      type: 'checkbox',
      label: 'Show on the About timeline',
      defaultValue: false,
      admin: {
        description:
          'The About page timeline lists only milestones with this ticked. Milestones with a business also appear on that business page.',
      },
    },
  ],
}
