import type { CollectionConfig } from 'payload'

import { anyone, isAdmin } from '@/access/roles'
import { blockDeleteIfReferenced } from '@/hooks/blockDeleteIfReferenced'
import { svgPathProblem } from '@/lib/integrity'

import { PROVINCES } from './shared'

export const Districts: CollectionConfig = {
  slug: 'districts',
  // Shapes come from the approved prototype's map data. Only admins change them.
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  admin: {
    group: 'Pages',
    useAsTitle: 'name',
    defaultColumns: ['name', 'code', 'province'],
    listSearchableFields: ['name', 'code'],
    description:
      'The 144 districts that make up the Pakistan map. Imported once; edit a name here if it is misspelled on the map.',
  },
  defaultSort: 'name',
  hooks: {
    beforeDelete: [
      blockDeleteIfReferenced([
        { by: 'locations', field: 'districts', noun: ['location', 'locations'] },
      ]),
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Name' },
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Map id',
      validate: (value: string | null | undefined) =>
        value && /^[a-z0-9-]+$/.test(value) ? true : 'Lowercase letters, digits and dashes only.',
      admin: { description: 'The id used in the map data, for example "peshawar". Do not change.' },
    },
    { name: 'province', type: 'select', required: true, options: PROVINCES },
    {
      type: 'row',
      fields: [
        {
          name: 'centroidX',
          type: 'number',
          required: true,
          label: 'Centre X',
          admin: { width: '50%' },
        },
        {
          name: 'centroidY',
          type: 'number',
          required: true,
          label: 'Centre Y',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'path',
      type: 'textarea',
      required: true,
      label: 'Shape (SVG path)',
      validate: (value: string | null | undefined) => svgPathProblem(value),
      admin: { description: 'Path data only (M, m, L, l, z and numbers). Do not edit by hand.' },
    },
  ],
}
