import { slugField, type CollectionConfig } from 'payload'

import { figureFields } from '@/fields/figure'
import { mediaField } from '@/fields/mediaField'
import { ruleOverrideField, ruleRichText, ruleText, ruleTextarea } from '@/fields/ruleText'
import { seoGroup } from '@/fields/seo'
import { withCollectionHooks } from '@/hooks/withCommonHooks'
import { isEnergyOnly } from '@/lib/businessKinds'

import { draftAccess, draftVersions, orderField } from './shared'

const energy = { isEnergy: isEnergyOnly }

export const CaseStudies = withCollectionHooks<CollectionConfig>({
  slug: 'case-studies',
  labels: { singular: 'Case study', plural: 'Case studies' },
  access: draftAccess,
  versions: draftVersions({ autosave: true }),
  admin: {
    group: 'Projects and documents',
    useAsTitle: 'title',
    defaultColumns: ['title', 'business', 'tabLabel', '_status'],
    listSearchableFields: ['title', 'tabLabel'],
    description:
      'The five featured stories on the Projects page, each with its own page. Do not enter contract values, PO numbers or partner company names.',
  },
  defaultSort: 'order',
  fields: [
    ruleText({ name: 'title', required: true, label: 'Title' }, energy),
    slugField({ useAsSlug: 'title' }),
    {
      type: 'row',
      fields: [
        {
          name: 'business',
          type: 'relationship',
          relationTo: 'businesses',
          required: true,
          label: 'Business',
          admin: { width: '50%' },
        },
        ruleText(
          {
            name: 'tabLabel',
            required: true,
            label: 'Tab label',
            admin: {
              width: '50%',
              description: 'Short, for the tab on the Projects page. For example "Hydropower".',
            },
          },
          energy,
        ),
      ],
    },
    mediaField({
      name: 'image',
      label: 'Image (optional)',
      description: 'Leave empty for stories shown with a diagram instead of a photo.',
    }),
    {
      name: 'facts',
      type: 'array',
      label: 'Key facts (up to 3)',
      maxRows: 3,
      admin: { description: 'Small labelled facts under the title, for example "Client: UNHCR".' },
      fields: [
        ruleText({ name: 'label', required: true, label: 'Label' }, energy),
        ruleText({ name: 'value', required: true, label: 'Value' }, energy),
      ],
    },
    ruleRichText({ name: 'intro', required: true, label: 'Introduction' }, energy),
    {
      name: 'numbers',
      type: 'array',
      label: 'Headline numbers (up to 3)',
      maxRows: 3,
      fields: figureFields(),
    },
    {
      name: 'stages',
      type: 'array',
      label: 'Stages (up to 3)',
      maxRows: 3,
      admin: { description: 'For example survey, build, run.' },
      fields: [
        ruleText({ name: 'label', required: true, label: 'Stage' }, energy),
        ruleTextarea({ name: 'text', required: true, label: 'What happened' }, energy),
      ],
    },
    {
      name: 'relatedProject',
      type: 'relationship',
      relationTo: 'projects',
      label: 'Related project',
    },
    orderField(),
    seoGroup(energy),
    ruleOverrideField(),
  ],
})
