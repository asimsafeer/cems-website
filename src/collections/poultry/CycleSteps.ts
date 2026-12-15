import type { CollectionConfig } from 'payload'

import { orderField, publicListAccess } from '../shared'

export const CycleSteps: CollectionConfig = {
  slug: 'cycle-steps',
  labels: { singular: 'Flock cycle step', plural: 'Flock cycle steps' },
  access: publicListAccess,
  admin: {
    group: 'Poultry',
    useAsTitle: 'title',
    defaultColumns: ['title', 'timing', 'order'],
    description: 'The five steps of a flock, from preparing the shed to cleaning and resting it.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Step',
      admin: { description: 'For example "Growing".' },
    },
    {
      name: 'timing',
      type: 'text',
      label: 'Timing',
      admin: { description: 'For example "Weeks 1 to 5" or "About 3 weeks".' },
    },
    { name: 'text', type: 'textarea', required: true, label: 'Explanation' },
    orderField(),
  ],
}
