import type { CollectionConfig } from 'payload'

import { mediaField } from '@/fields/mediaField'
import { withCollectionHooks } from '@/hooks/withCommonHooks'
import { consentProblem } from '@/lib/integrity'

import { draftAccess, draftVersions, internalNotesField, orderField } from './shared'

export const People = withCollectionHooks<CollectionConfig>({
  slug: 'people',
  access: draftAccess,
  versions: draftVersions(),
  admin: {
    group: 'People',
    useAsTitle: 'name',
    defaultColumns: ['name', 'title', 'units', 'isLeader', 'consentToPublish', '_status'],
    listSearchableFields: ['name', 'title'],
    description:
      'Staff and leaders shown on the Team page and on business pages. A photo or a personal quote needs the person’s consent to publish.',
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'As the person wants it shown, for example "Engr Farhan Khattak".' },
    },
    {
      name: 'title',
      type: 'text',
      label: 'Job title',
      admin: { description: 'For example "Head of CEMS Energy".' },
    },
    {
      name: 'bio',
      type: 'textarea',
      label: 'What they do (optional)',
      admin: {
        description: 'One or two sentences about the role, shown on the business page.',
      },
    },
    {
      name: 'units',
      type: 'relationship',
      relationTo: 'units',
      hasMany: true,
      label: 'Units',
      admin: {
        description: 'A person can belong to more than one unit. They are still counted once.',
      },
    },
    {
      name: 'isLeader',
      type: 'checkbox',
      label: 'Leader (shown as a card on the Team page)',
      defaultValue: false,
    },
    mediaField({
      name: 'photo',
      label: 'Photo',
      description: 'Optional. Needs the person’s consent below.',
    }),
    {
      name: 'quote',
      type: 'textarea',
      label: 'Personal quote (optional)',
      admin: { description: 'Needs the person’s consent below.' },
    },
    {
      name: 'consentToPublish',
      type: 'checkbox',
      label: 'Consent to publish photo or quote',
      defaultValue: false,
      validate: (_value: boolean | null | undefined, { siblingData }: { siblingData?: unknown }) =>
        consentProblem((siblingData ?? {}) as Parameters<typeof consentProblem>[0]),
      admin: {
        description:
          'Tick only when the person has agreed (in writing) to this photo or quote being public.',
      },
    },
    {
      name: 'consentNote',
      type: 'text',
      label: 'Where consent is recorded',
      admin: {
        description: 'For example "Email from Hamza, 14 Jan 2026".',
        condition: (_data, sibling) => sibling?.consentToPublish === true,
      },
    },
    {
      name: 'needsConfirmation',
      type: 'checkbox',
      label: 'Name or title still to be confirmed with CEMS',
      defaultValue: false,
      admin: { description: 'For single-name entries and uncertain spellings.' },
    },
    orderField(),
    internalNotesField(),
  ],
})
