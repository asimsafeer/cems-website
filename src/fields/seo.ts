import type { GroupField } from 'payload'
import { MetaDescriptionField, MetaImageField, MetaTitleField } from '@payloadcms/plugin-seo/fields'

/** Search and social preview fields. Leave empty to fall back to the page title and lead. */
export const seoGroup = (): GroupField => ({
  name: 'meta',
  type: 'group',
  label: 'Search and sharing (SEO)',
  fields: [
    MetaTitleField({ hasGenerateFn: false }),
    MetaDescriptionField({}),
    MetaImageField({ relationTo: 'media' }),
  ],
})
