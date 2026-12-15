import type { GroupField, TextareaField, TextField } from 'payload'
import { MetaDescriptionField, MetaImageField, MetaTitleField } from '@payloadcms/plugin-seo/fields'

import { withRuleValidation } from './ruleText'

/** Search and social preview fields. Leave empty to fall back to the page title and lead. */
export const seoGroup = (options?: Parameters<typeof withRuleValidation>[1]): GroupField => ({
  name: 'meta',
  type: 'group',
  label: 'Search and sharing (SEO)',
  fields: [
    // Title and description are public text, so the content rules apply to them too.
    withRuleValidation(MetaTitleField({ hasGenerateFn: false }) as TextField, options),
    withRuleValidation(MetaDescriptionField({}) as TextareaField, options),
    MetaImageField({ relationTo: 'media' }),
  ],
})
