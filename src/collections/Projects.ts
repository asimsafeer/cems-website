import { slugField, type CollectionConfig } from 'payload'

import { staffFieldAccess } from '@/access/roles'
import { figureFields } from '@/fields/figure'
import { mediaField } from '@/fields/mediaField'
import { ruleOverrideField, ruleRichText, ruleText, ruleTextarea } from '@/fields/ruleText'
import { seoGroup } from '@/fields/seo'
import { blockDeleteIfReferenced } from '@/hooks/blockDeleteIfReferenced'
import { withCollectionHooks } from '@/hooks/withCommonHooks'
import { lexicalToText } from '@/lib/contentRules'
import { isEnergyOnly } from '@/lib/businessKinds'
import { flagshipProblem, projectBusinessesProblem, projectYearProblem } from '@/lib/integrity'

import { draftAccess, draftVersions } from './shared'

const energy = { isEnergy: isEnergyOnly }

export const PROJECT_SECTORS = [
  'Healthcare',
  'Commercial',
  'Hydropower',
  'Residential',
  'Humanitarian',
  'Public buildings',
  'Own operations',
  'Transport',
  'Health and education',
  'Industry',
  'Research and policy',
  'Infrastructure',
].map((label) => ({ label, value: label.toLowerCase().replaceAll(' ', '-') }))

/** `oman` is the country; the O&M business key is `om`. Distinct names avoid the clash in the prototype. */
export const PROJECT_REGIONS = [
  { label: 'Khyber Pakhtunkhwa', value: 'kp' },
  { label: 'Punjab', value: 'pj' },
  { label: 'Balochistan', value: 'bl' },
  { label: 'Sindh', value: 'sd' },
  { label: 'Azad Jammu and Kashmir', value: 'ajk' },
  { label: 'Gilgit-Baltistan', value: 'gb' },
  { label: 'Islamabad', value: 'ict' },
  { label: 'Several regions', value: 'multi' },
  { label: 'Saudi Arabia', value: 'sa' },
  { label: 'Oman', value: 'oman' },
]

export const Projects = withCollectionHooks<CollectionConfig>({
  slug: 'projects',
  access: draftAccess,
  versions: draftVersions({ autosave: true }),
  admin: {
    group: 'Projects and documents',
    useAsTitle: 'title',
    defaultColumns: ['title', 'businesses', 'client', 'year', 'flagship', '_status'],
    listSearchableFields: ['title', 'client', 'place'],
    description:
      'Every CEMS project and programme. A project shared by two businesses (for example a hydropower plant) is one record with two business tags. Do not enter contract values, PO numbers or personal contact details.',
  },
  defaultSort: '-updatedAt',
  hooks: {
    beforeDelete: [
      blockDeleteIfReferenced([
        { by: 'documents', field: 'project', noun: ['document', 'documents'] },
        { by: 'case-studies', field: 'relatedProject', noun: ['case study', 'case studies'] },
      ]),
    ],
  },
  fields: [
    ruleText(
      {
        name: 'title',
        required: true,
        label: 'Title',
        admin: {
          description:
            'For example "Solar for Hayatabad Medical Complex". No client contract numbers.',
        },
      },
      energy,
    ),
    slugField({ useAsSlug: 'title' }),
    {
      name: 'businesses',
      type: 'relationship',
      relationTo: 'businesses',
      hasMany: true,
      required: true,
      label: 'Businesses',
      validate: (value: unknown) => projectBusinessesProblem(value),
      admin: {
        description: 'Pick every business involved. Hydropower plants are usually Energy and MEP.',
      },
    },
    {
      type: 'row',
      fields: [
        ruleText(
          {
            name: 'client',
            label: 'Client',
            admin: {
              width: '50%',
              description: 'Optional. Leave empty if not agreed for publication.',
            },
          },
          energy,
        ),
        ruleText(
          {
            name: 'place',
            label: 'Place',
            admin: { width: '50%', description: 'For example "Kalam, Swat".' },
          },
          energy,
        ),
      ],
    },
    {
      name: 'regions',
      type: 'select',
      hasMany: true,
      label: 'Regions',
      options: PROJECT_REGIONS,
      admin: { description: 'Used by the region filter on the Projects page.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'year',
          type: 'number',
          label: 'Year',
          validate: (value: number | null | undefined) => projectYearProblem(value),
          admin: {
            width: '34%',
            step: 1,
            description:
              'Optional. 2015 up to next year. Leave empty if unknown: the site then shows nothing.',
          },
        },
        ruleText(
          {
            name: 'yearLabel',
            label: 'Year as shown',
            admin: { width: '33%', description: 'Optional, for ranges: "2021 to 2023".' },
          },
          energy,
        ),
        {
          name: 'sector',
          type: 'select',
          label: 'Sector',
          options: PROJECT_SECTORS,
          admin: { width: '33%' },
        },
      ],
    },
    ruleRichText(
      {
        name: 'scope',
        label: 'Scope',
        admin: { description: 'What CEMS did, in a few sentences. Public text.' },
      },
      energy,
    ),
    {
      name: 'figure',
      type: 'group',
      label: 'Headline figure (optional)',
      admin: {
        description: 'For example 599 MW. Required for flagship projects unless there is a scope.',
      },
      fields: figureFields({ labelRequired: false }).map((field) => field),
    },
    {
      name: 'homeCard',
      type: 'group',
      label: 'Home page card (optional)',
      admin: {
        description:
          'Only for projects ticked "Featured on Home". The wording of the card on the Home page: a short label, a headline, one paragraph and up to two small facts. Leave empty to use the project title and scope.',
      },
      fields: [
        {
          name: 'order',
          type: 'number',
          label: 'Position on Home',
          defaultValue: 100,
          admin: { description: 'Lower numbers come first among the featured projects.' },
        },
        ruleText({ name: 'kicker', label: 'Label above the headline' }, energy),
        ruleText({ name: 'title', label: 'Headline' }, energy),
        ruleTextarea({ name: 'text', label: 'Paragraph' }, energy),
        {
          name: 'bigStat',
          type: 'group',
          label: 'Large figure instead of a photo (optional)',
          fields: [
            ruleText({ name: 'value', label: 'Figure, as shown' }, energy),
            ruleText({ name: 'label', label: 'Caption' }, energy),
          ],
        },
        {
          name: 'facts',
          type: 'array',
          label: 'Small facts (up to 2)',
          maxRows: 2,
          fields: [
            ruleText({ name: 'value', required: true, label: 'Value, as shown' }, energy),
            ruleText({ name: 'label', required: true, label: 'Caption' }, energy),
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'flagship',
          type: 'checkbox',
          label: 'Flagship project',
          defaultValue: false,
          validate: (
            value: boolean | null | undefined,
            { siblingData }: { siblingData?: unknown },
          ) => {
            const data = (siblingData ?? {}) as { figure?: unknown; scope?: unknown }
            const scope =
              data.scope && typeof data.scope === 'object' ? lexicalToText(data.scope) : data.scope
            return flagshipProblem({ flagship: value, figure: data.figure, scope })
          },
          admin: { width: '34%', description: 'Business pages show flagship projects only.' },
        },
        {
          name: 'featuredOnHome',
          type: 'checkbox',
          label: 'Featured on Home',
          defaultValue: false,
          admin: { width: '33%' },
        },
        {
          name: 'programme',
          type: 'checkbox',
          label: 'Programme (covers many sites)',
          defaultValue: false,
          admin: { width: '33%' },
        },
      ],
    },
    {
      name: 'sites',
      type: 'array',
      label: 'Sites',
      admin: {
        description:
          'For programmes: the individual sites, for example schools or health facilities.',
      },
      fields: [ruleText({ name: 'name', required: true, label: 'Site' }, energy)],
    },
    {
      name: 'photos',
      type: 'array',
      label: 'Photos',
      fields: [
        mediaField({ name: 'photo', label: 'Photo', required: true }),
        ruleText({ name: 'caption', label: 'Caption' }, energy),
      ],
    },
    ruleTextarea({
      name: 'internalNotes',
      label: 'Internal notes (staff only)',
      access: { read: staffFieldAccess, create: staffFieldAccess, update: staffFieldAccess },
      admin: { description: 'Not shown on the website and not returned to the public.' },
    }),
    seoGroup(energy),
    ruleOverrideField(),
  ],
})
