import type { CollectionConfig } from 'payload'

import { orderField, publicListAccess } from './shared'

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  access: publicListAccess,
  admin: {
    group: 'Pages',
    useAsTitle: 'question',
    defaultColumns: ['question', 'page', 'order'],
    listSearchableFields: ['question'],
    description: 'Questions and answers shown on a page, for example the Contact page.',
  },
  defaultSort: 'order',
  fields: [
    { name: 'question', type: 'text', required: true, label: 'Question' },
    { name: 'answer', type: 'richText', required: true, label: 'Answer' },
    {
      name: 'page',
      type: 'select',
      required: true,
      defaultValue: 'contact',
      options: [
        { label: 'Contact', value: 'contact' },
        { label: 'Careers', value: 'careers' },
        { label: 'Hotel', value: 'hotel' },
      ],
      admin: { description: 'Where the question appears.' },
    },
    orderField(),
  ],
}
