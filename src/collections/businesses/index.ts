import { slugField, type CollectionConfig } from 'payload'

import { ruleOverrideField } from '@/fields/ruleText'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { draftAccessAdminDelete, draftVersions, orderField } from '../shared'
import { basicsTab, copyTab, heroTab, sectionsTab, seoTab } from './tabs'

export const Businesses = withCollectionHooks<CollectionConfig>({
  slug: 'businesses',
  labels: { singular: 'Business', plural: 'Businesses' },
  access: draftAccessAdminDelete,
  versions: draftVersions({ autosave: true }),
  admin: {
    group: 'Businesses',
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'order', '_status'],
    listSearchableFields: ['name', 'shortName'],
    description:
      'The five businesses. Each has one record; tabs show only what applies to that business. Do not enter contract values, PO numbers or personal emails.',
  },
  defaultSort: 'order',
  fields: [
    {
      type: 'tabs',
      tabs: [basicsTab, heroTab, sectionsTab, copyTab, seoTab],
    },
    slugField({ useAsSlug: 'name', position: 'sidebar' }),
    orderField(),
    ruleOverrideField(),
  ],
})
