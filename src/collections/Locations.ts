import type { CollectionConfig, RelationshipFieldManyValidation } from 'payload'

import { blockDeleteIfReferenced } from '@/hooks/blockDeleteIfReferenced'

import { orderField, PROVINCES, publicListAccess } from './shared'

/** Every district id must exist, so a deleted district cannot leave a place pointing at nothing. */
const validateDistricts: RelationshipFieldManyValidation = async (value, { siblingData, req }) => {
  const abroad = (siblingData as { abroad?: boolean } | undefined)?.abroad === true
  const ids = (Array.isArray(value) ? value : [])
    .map((v) =>
      typeof v === 'object' && v !== null
        ? ((v as { value?: unknown; id?: unknown }).value ?? (v as { id?: unknown }).id)
        : v,
    )
    .filter((v): v is number | string => typeof v === 'number' || typeof v === 'string')
  if (abroad) return ids.length === 0 ? true : 'Places outside Pakistan have no districts.'
  if (ids.length === 0) return 'Pick at least one district.'
  const { totalDocs } = await req.payload.count({
    collection: 'districts',
    where: { id: { in: ids } },
    overrideAccess: true,
    // Join the request's transaction, so a place saved in the same transaction as its districts validates.
    req,
  })
  return totalDocs === new Set(ids.map(String)).size
    ? true
    : 'One of the districts no longer exists. Remove it and pick again.'
}

export const Locations: CollectionConfig = {
  slug: 'locations',
  access: publicListAccess,
  admin: {
    group: 'Pages',
    useAsTitle: 'name',
    defaultColumns: ['name', 'province', 'abroad', 'order'],
    listSearchableFields: ['name'],
    description:
      'Places where CEMS has worked, shown on the maps. Pick the districts that make up the place. Places outside Pakistan have no district.',
  },
  defaultSort: 'order',
  hooks: {
    beforeDelete: [
      blockDeleteIfReferenced([
        // Businesses list their map sites as rows that point here.
        { by: 'businesses', field: 'map.sites.location', noun: ['business', 'businesses'] },
      ]),
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'For example "Kalam" or "Quetta".' },
    },
    {
      name: 'abroad',
      type: 'checkbox',
      label: 'Outside Pakistan',
      defaultValue: false,
      admin: {
        description: 'Tick for places with no district on the map, such as Saudi Arabia or Oman.',
      },
    },
    {
      name: 'country',
      type: 'text',
      label: 'Country',
      validate: (value: string | null | undefined, { siblingData }: { siblingData?: unknown }) =>
        (siblingData as { abroad?: boolean } | undefined)?.abroad && !value?.trim()
          ? 'Say which country.'
          : true,
      admin: {
        condition: (_data, sibling) => sibling?.abroad === true,
        description: 'For example "Saudi Arabia".',
      },
    },
    {
      name: 'province',
      type: 'select',
      options: PROVINCES,
      admin: { condition: (_data, sibling) => sibling?.abroad !== true },
      validate: (value: string | null | undefined, { siblingData }: { siblingData?: unknown }) =>
        !(siblingData as { abroad?: boolean } | undefined)?.abroad && !value
          ? 'Pick a province.'
          : true,
    },
    {
      name: 'districts',
      type: 'relationship',
      relationTo: 'districts',
      hasMany: true,
      label: 'Districts on the map',
      admin: { condition: (_data, sibling) => sibling?.abroad !== true },
      validate: validateDistricts,
    },
    {
      name: 'businesses',
      type: 'relationship',
      relationTo: 'businesses',
      hasMany: true,
      label: 'Businesses that worked here',
      admin: { description: 'Optional. Used for the About page map filter.' },
    },
    {
      name: 'highlights',
      type: 'array',
      label: 'Highlights',
      admin: {
        description:
          'Short facts shown when the place is selected on the map, for example "Head office".',
      },
      fields: [{ name: 'text', type: 'text', required: true, label: 'Highlight' }],
    },
    {
      name: 'outreach',
      type: 'checkbox',
      label: 'Show on the About outreach map',
      defaultValue: false,
      admin: {
        description:
          'The About page counts and maps the places with this ticked. Places that only appear on a business map (Energy or MEP sites) leave it off.',
      },
    },
    orderField(),
  ],
}
