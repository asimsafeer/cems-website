import type { CollapsibleField, Field, Tab, Where } from 'payload'

import { businessFigureFields, figureFields } from '@/fields/figure'
import { mediaField } from '@/fields/mediaField'
import { ruleRichText, ruleText, ruleTextarea } from '@/fields/ruleText'
import { seoGroup } from '@/fields/seo'
import { validateHref } from '@/fields/linkField'

import {
  buttonFields,
  isStandard,
  kindIconField,
  kindIs,
  milestonesForBusiness,
  sectionCopy,
} from './helpers'

const bullets = (name: string, label: string, description?: string): Field => ({
  name,
  type: 'array',
  label,
  admin: description ? { description } : undefined,
  fields: [ruleText({ name: 'text', required: true, label: 'Text' })],
})

/** Section copy that only the O&M page uses. */
const omCopy = (name: string, label: string) => ({
  ...sectionCopy(name, label),
  admin: { condition: when(kindIs('om')) },
})

const when =
  (test: (data: Record<string, unknown>) => boolean) =>
  (data: Record<string, unknown> | undefined): boolean =>
    test((data ?? {}) as Record<string, unknown>)

/**
 * A kind-specific part of the form. Payload hides a collapsible when its condition is false, so an
 * editor only sees the sections that apply to the business they are editing. (Tabs cannot do this:
 * the admin ignores a tab's condition.)
 */
const section = (
  label: string,
  condition: (data: Record<string, unknown>) => boolean,
  fields: Field[],
): CollapsibleField => ({
  type: 'collapsible',
  label,
  admin: { initCollapsed: true, condition: when(condition) },
  fields,
})

export const basicsTab: Tab = {
  label: 'Basics',
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      unique: true,
      index: true,
      label: 'Which business',
      options: [
        { label: 'CEMS Energy', value: 'energy' },
        { label: 'CEMS MEP', value: 'mep' },
        { label: 'CEMS O&M', value: 'om' },
        { label: 'Florid Hotel Kalam (Hospitality)', value: 'hospitality' },
        { label: 'CEMS Poultry', value: 'poultry' },
      ],
      admin: { description: 'Decides which tabs appear. Set once and do not change.' },
    },
    {
      type: 'row',
      fields: [
        ruleText({
          name: 'name',
          required: true,
          label: 'Name',
          admin: { width: '60%', description: 'For example "CEMS Energy".' },
        }),
        ruleText({
          name: 'shortName',
          required: true,
          label: 'Short name',
          admin: { width: '40%', description: 'For example "Energy".' },
        }),
      ],
    },
    {
      type: 'row',
      fields: [
        mediaField({
          name: 'logoLight',
          label: 'Logo for light backgrounds',
          required: true,
          description: 'Energy: use the dark-lettered logo here.',
        }),
        mediaField({
          name: 'logoDark',
          label: 'Logo for dark backgrounds',
          description: 'Optional.',
        }),
      ],
    },
    mediaField({
      name: 'cardImage',
      label: 'Card photo',
      description: 'Shown on the Home and About business cards (4:3).',
    }),
    ruleText({
      name: 'navSubtitle',
      label: 'Menu subtitle',
      admin: {
        description:
          'One line under the name in the Businesses menu. For O&M use the neutral wording: "Operation and maintenance of critical infrastructure".',
      },
    }),
    ruleTextarea({ name: 'cardDescription', label: 'Home card description' }),
    ruleTextarea({ name: 'aboutDescription', label: 'About page description' }),
    {
      type: 'row',
      fields: [
        {
          name: 'accentColour',
          type: 'text',
          label: 'Accent colour',
          custom: { ruleExempt: 'colour code' },
          validate: (value: string | null | undefined) =>
            !value || /^#[0-9a-fA-F]{6}$/.test(value)
              ? true
              : 'Use a six-digit colour such as #F2B705.',
          admin: { width: '50%', description: 'Six-digit colour code, for example #F2B705.' },
        },
        {
          name: 'contactEmail',
          type: 'email',
          label: 'Enquiry inbox',
          admin: {
            width: '50%',
            description: 'Where enquiries for this business are sent. Empty uses the main address.',
          },
        },
      ],
    },
  ],
}

export const heroTab: Tab = {
  label: 'Hero',
  fields: [
    {
      name: 'hero',
      type: 'group',
      label: 'Top of the page',
      fields: [
        {
          type: 'row',
          fields: [
            ruleText({ name: 'titleLine1', label: 'Heading, first line', admin: { width: '50%' } }),
            ruleText({
              name: 'titleLine2',
              label: 'Heading, second line (orange)',
              admin: { width: '50%' },
            }),
          ],
        },
        ruleTextarea({ name: 'lead', label: 'Intro paragraph' }),
        buttonFields('primaryButton', 'First button'),
        buttonFields('secondaryButton', 'Second button'),
        {
          name: 'figs',
          type: 'array',
          label: 'Four hero figures',
          maxRows: 4,
          admin: { description: 'Big numbers under the heading. Up to four.' },
          fields: businessFigureFields(),
        },
        {
          name: 'photos',
          type: 'array',
          label: 'Hero photos',
          maxRows: 3,
          admin: {
            condition: (data) => kindIs('hospitality', 'poultry')(data),
            description: 'Photo mosaic at the top. Up to three.',
          },
          fields: [mediaField({ name: 'photo', label: 'Photo', required: true })],
        },
      ],
    },
  ],
}

export const overviewSection: CollapsibleField = section('Overview', isStandard, [
  {
    name: 'overview',
    type: 'group',
    label: 'Who we are and who we serve',
    fields: [
      ruleTextarea({ name: 'intro', label: 'Opening paragraph' }),
      {
        name: 'body',
        type: 'array',
        label: 'More paragraphs',
        fields: [ruleTextarea({ name: 'text', required: true, label: 'Paragraph' })],
      },
      {
        name: 'partners',
        type: 'array',
        label: 'Partners and clients',
        admin: {
          description:
            'Pick a client with a logo, or type a name. Only clients with permission should be listed.',
        },
        fields: [
          { name: 'client', type: 'relationship', relationTo: 'clients', label: 'Client' },
          ruleText({ name: 'name', label: 'Or type a name' }),
        ],
      },
      {
        name: 'serve',
        type: 'array',
        label: '"Who we work for" cards',
        maxRows: 4,
        fields: [
          kindIconField(),
          ruleText({ name: 'title', required: true, label: 'Title' }),
          ruleTextarea({ name: 'text', required: true, label: 'Text' }),
        ],
      },
    ],
  },
])

export const servicesSection: CollapsibleField = section('Services', isStandard, [
  {
    name: 'services',
    type: 'array',
    label: 'Services (five or six)',
    maxRows: 6,
    admin: { description: 'The first one is open when the page loads.' },
    fields: [
      {
        type: 'row',
        fields: [
          kindIconField(),
          {
            name: 'key',
            type: 'text',
            required: true,
            label: 'Short key',
            custom: { ruleExempt: 'identifier' },
            validate: (value: string | null | undefined) =>
              value && /^[a-z0-9-]+$/.test(value)
                ? true
                : 'Lowercase letters, digits and dashes only, for example "solar".',
            admin: { description: 'Used for links and the map filter. Never changes.' },
          },
        ],
      },
      ruleText({ name: 'name', required: true, label: 'Name' }),
      ruleText({ name: 'short', label: 'One-line summary' }),
      ruleTextarea({ name: 'description', required: true, label: 'Description' }),
      {
        name: 'figure',
        type: 'group',
        label: 'Proof figure',
        fields: figureFields({ labelRequired: false }),
      },
      bullets('delivers', 'What we deliver'),
      bullets('examples', 'Where we have done it'),
    ],
  },
])

export const approachSection: CollapsibleField = section('Approach', isStandard, [
  {
    name: 'steps',
    type: 'array',
    label: 'Steps of our approach (five)',
    maxRows: 6,
    fields: [
      ruleText({ name: 'title', required: true, label: 'Step title' }),
      ruleTextarea({ name: 'text', required: true, label: 'What happens' }),
      bullets('bullets', 'Key points'),
      ruleText({ name: 'example', label: 'Example' }),
    ],
  },
])

export const flagshipSection: CollapsibleField = section('Flagship projects', isStandard, [
  {
    name: 'flag',
    type: 'group',
    label: 'Headline block',
    fields: [
      ruleText({ name: 'eyebrow', label: 'Small heading above' }),
      ruleText({ name: 'title', label: 'Heading' }),
      ruleTextarea({ name: 'lead', label: 'Intro paragraph' }),
      {
        name: 'nums',
        type: 'array',
        label: 'Four numbers',
        maxRows: 4,
        fields: businessFigureFields(),
      },
      ruleText({ name: 'barsHeading', label: 'Bar chart heading' }),
      ruleText({
        name: 'barsHint',
        label: 'Bar chart hint',
        admin: { description: 'For example "Select a bar to learn more".' },
      }),
      {
        name: 'bars',
        type: 'array',
        label: 'Bar chart rows',
        maxRows: 8,
        fields: [
          ruleText({ name: 'label', required: true, label: 'Label' }),
          { name: 'value', type: 'number', required: true, min: 0, label: 'Value' },
          ruleText({ name: 'note', label: 'Note when selected' }),
        ],
      },
      {
        type: 'row',
        fields: [
          ruleText({
            name: 'unit',
            label: 'Unit of the bars',
            admin: { width: '50%', description: 'For example "MW" or "hospitals".' },
          }),
          {
            name: 'decimals',
            type: 'number',
            min: 0,
            max: 3,
            defaultValue: 0,
            label: 'Decimals',
            admin: { width: '50%', step: 1 },
          },
        ],
      },
    ],
  },
  {
    name: 'flagshipProjects',
    type: 'relationship',
    relationTo: 'projects',
    hasMany: true,
    maxRows: 4,
    label: 'Flagship projects to show (up to four)',
    filterOptions: ({ id }): Where =>
      id
        ? { and: [{ flagship: { equals: true } }, { businesses: { in: [id] } }] }
        : { flagship: { equals: true } },
    admin: { description: 'Only flagship projects of this business can be picked.' },
  },
  {
    name: 'flagshipCards',
    type: 'array',
    label: 'Flagship cards (up to four)',
    maxRows: 4,
    admin: {
      description:
        'The four cards under the headline block. Each summarises a flagship project or a group of projects; link the main project so the card can open its page.',
    },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'type',
            type: 'text',
            label: 'Filter type key',
            custom: { ruleExempt: 'identifier' },
            admin: { width: '30%', description: 'One of the keys under "Filter types", if any.' },
          },
          ruleText({ name: 'meta1', label: 'Year or place', admin: { width: '35%' } }),
          ruleText({ name: 'meta2', label: 'Client or sector', admin: { width: '35%' } }),
        ],
      },
      ruleText({ name: 'title', required: true, label: 'Title' }),
      {
        name: 'figure',
        type: 'group',
        label: 'Headline figure',
        fields: figureFields({ labelRequired: false }),
      },
      ruleTextarea({ name: 'description', label: 'Description' }),
      bullets('points', 'Key points'),
      {
        name: 'project',
        type: 'relationship',
        relationTo: 'projects',
        label: 'Main project (optional)',
      },
    ],
  },
  ruleText({ name: 'viewAllLabel', label: '"View all projects" link text' }),
])

export const mediaSection: CollapsibleField = section('Photos', isStandard, [
  {
    name: 'ownSites',
    type: 'array',
    label: 'Our own sites',
    admin: {
      condition: (data) => kindIs('energy')(data),
      description: 'Energy only: solar we built and run ourselves.',
    },
    fields: [
      ruleText({ name: 'name', required: true, label: 'Site' }),
      ruleText({ name: 'where', label: 'Place' }),
      {
        type: 'row',
        fields: [
          {
            name: 'kw',
            type: 'number',
            min: 0,
            label: 'Size (kW)',
            admin: { width: '30%', step: 0.1 },
          },
          ruleText({
            name: 'type',
            label: 'System type',
            admin: {
              width: '70%',
              description: 'For example "Hybrid" or "42 kW on-grid and 6 kW hybrid".',
            },
          }),
        ],
      },
      ruleTextarea({ name: 'description', label: 'Description' }),
      {
        name: 'photos',
        type: 'array',
        label: 'Photos',
        fields: [mediaField({ name: 'photo', label: 'Photo', required: true })],
      },
    ],
  },
  {
    name: 'gallery',
    type: 'array',
    label: 'Project gallery',
    admin: {
      condition: (data) => kindIs('mep', 'om')(data),
      description: 'MEP and O&M: photos with a short caption.',
    },
    fields: [
      ruleText({ name: 'name', required: true, label: 'Name' }),
      ruleText({ name: 'where', label: 'Place' }),
      mediaField({
        name: 'image',
        label: 'Photo',
        required: true,
        description: 'Needs alt text and cleared rights in Media.',
      }),
      ruleText({ name: 'sector', label: 'Sector or contract' }),
      ruleTextarea({ name: 'scope', label: 'Scope' }),
      ruleTextarea({ name: 'description', label: 'Description' }),
      bullets('points', 'What we do (short points)', 'Shown as a list under the description.'),
    ],
  },
  {
    name: 'mediaTotals',
    type: 'array',
    label: 'Totals under the photos',
    maxRows: 4,
    admin: {
      description:
        'The short row of figures under the photos. A figure can be typed, taken from Settings, Figures, or worked out from the sites (total kW, number of sites) so it never goes out of date.',
    },
    fields: [
      {
        name: 'source',
        type: 'select',
        required: true,
        defaultValue: 'typed',
        label: 'Where the number comes from',
        options: [
          { label: 'Typed or from a figure key', value: 'typed' },
          { label: 'Total size of our own sites (kW)', value: 'sumKw' },
          { label: 'Number of our own sites', value: 'siteCount' },
        ],
        admin: {
          description: 'The two computed choices apply to Energy, which lists its own sites.',
        },
      },
      ...businessFigureFields(),
    ],
  },
])

export const mapSection: CollapsibleField = section('Where we work', kindIs('energy', 'mep'), [
  {
    name: 'map',
    type: 'group',
    label: 'Map',
    fields: [
      {
        name: 'types',
        type: 'array',
        label: 'Filter types',
        admin: {
          description: 'The filter chips above the map: service types (Energy) or sectors (MEP).',
        },
        fields: [
          {
            name: 'key',
            type: 'text',
            required: true,
            label: 'Short key',
            custom: { ruleExempt: 'identifier' },
            validate: (value: string | null | undefined) =>
              value && /^[a-z0-9-]+$/.test(value)
                ? true
                : 'Lowercase letters, digits and dashes only.',
          },
          ruleText({ name: 'label', required: true, label: 'Label' }),
          {
            name: 'colour',
            type: 'text',
            label: 'Colour',
            custom: { ruleExempt: 'colour code' },
            validate: (value: string | null | undefined) =>
              !value || /^#[0-9a-fA-F]{6}$/.test(value)
                ? true
                : 'Use a six-digit colour such as #EA7622.',
          },
        ],
      },
      {
        name: 'sites',
        type: 'array',
        label: 'Places on the map',
        admin: {
          description:
            'Each row is a place with the work done there. Places outside Pakistan are listed separately.',
        },
        fields: [
          {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            required: true,
            label: 'Place',
          },
          ruleText({
            name: 'label',
            label: 'Label on the map',
            admin: { description: 'Leave empty to use the place name.' },
          }),
          {
            name: 'items',
            type: 'array',
            label: 'Work done here',
            fields: [
              {
                name: 'type',
                type: 'text',
                required: true,
                label: 'Filter type key',
                custom: { ruleExempt: 'identifier' },
                validate: (value: string | null | undefined, { data }: { data?: unknown }) => {
                  const types = (
                    (data as { map?: { types?: { key?: string }[] } } | undefined)?.map?.types ?? []
                  ).map((t) => t.key)
                  return value && types.includes(value)
                    ? true
                    : 'Use one of the keys defined in "Filter types".'
                },
                admin: { description: 'One of the keys under "Filter types".' },
              },
              ruleText({ name: 'text', required: true, label: 'What was done' }),
            ],
          },
        ],
      },
      {
        name: 'extraStats',
        type: 'array',
        label: 'Extra figures beside the map',
        maxRows: 3,
        admin: {
          description:
            'Districts, provinces and places abroad are counted for you. Add anything else worth a figure, for example "49 refugee villages".',
        },
        fields: [
          ruleText({ name: 'value', required: true, label: 'Number', admin: { width: '30%' } }),
          ruleText({ name: 'label', required: true, label: 'Caption', admin: { width: '70%' } }),
        ],
      },
      ruleText({ name: 'outsideLabel', label: 'Heading for places outside Pakistan' }),
    ],
  },
])

export const journeySection: CollapsibleField = section('Journey, impact and team', isStandard, [
  {
    name: 'journey',
    type: 'relationship',
    relationTo: 'milestones',
    hasMany: true,
    label: 'Journey milestones',
    filterOptions: milestonesForBusiness,
    admin: {
      description:
        'Only milestones tagged with this business can be picked. Create them under Pages, Milestones.',
    },
  },
  {
    name: 'impact',
    type: 'array',
    label: 'Impact figures (four)',
    maxRows: 4,
    fields: businessFigureFields(),
  },
  {
    name: 'sdgs',
    type: 'array',
    label: 'Goals this business contributes to',
    admin: { description: 'Four or five goals with how the business contributes.' },
    fields: [
      { name: 'sdg', type: 'relationship', relationTo: 'sdgs', required: true, label: 'Goal' },
      ruleTextarea({ name: 'text', required: true, label: 'How we contribute' }),
    ],
  },
  { name: 'head', type: 'relationship', relationTo: 'people', label: 'Head of the business' },
  {
    name: 'team',
    type: 'relationship',
    relationTo: 'people',
    hasMany: true,
    label: 'Team members shown on the page',
  },
])

export const copyTab: Tab = {
  label: 'Section text and call to action',
  fields: [
    {
      name: 'copy',
      type: 'group',
      label: 'Section headings',
      admin: {
        description:
          'Every section heading and intro. A section with no content is hidden, with its menu link.',
      },
      fields: [
        sectionCopy('overview', 'Overview'),
        sectionCopy('services', 'Services'),
        sectionCopy('approach', 'Approach'),
        sectionCopy('flagship', 'Flagship projects'),
        sectionCopy('media', 'Photos'),
        sectionCopy('map', 'Where we work'),
        sectionCopy('journey', 'Journey'),
        sectionCopy('impact', 'Impact'),
        sectionCopy('team', 'Team'),
        sectionCopy('others', 'Other businesses'),
        omCopy('story', 'O&M: the story in 2020 and 2026'),
      ],
    },
    {
      name: 'cta',
      type: 'group',
      label: 'Call to action band',
      fields: [
        ruleText({ name: 'heading', label: 'Heading' }),
        ruleTextarea({ name: 'text', label: 'Text' }),
        buttonFields('button', 'Button'),
      ],
    },
  ],
}

export const estimatorSection: CollapsibleField = section('Solar estimator', kindIs('energy'), [
  {
    name: 'estimator',
    type: 'group',
    label: 'Solar estimator',
    admin: {
      description:
        'The numbers it uses (yield, panel size, presets) are under Settings, Solar estimator.',
    },
    fields: [
      {
        name: 'enabled',
        type: 'checkbox',
        label: 'Show the estimator on this page',
        defaultValue: true,
      },
      ruleText({ name: 'eyebrow', label: 'Small heading above' }),
      ruleText({ name: 'heading', label: 'Heading' }),
      ruleTextarea({ name: 'lead', label: 'Intro paragraph' }),
      ruleText({
        name: 'ctaLabel',
        label: 'Button text',
        admin: { description: 'For example "Request a site assessment".' },
      }),
    ],
  },
])

export const omSection: CollapsibleField = section('O&M story and route', kindIs('om'), [
  {
    name: 'om',
    type: 'group',
    label: 'O&M extras',
    fields: [
      {
        name: 'contracts',
        type: 'array',
        label: 'Contracts',
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'key',
                type: 'text',
                required: true,
                label: 'Short key',
                custom: { ruleExempt: 'identifier' },
                validate: (value: string | null | undefined) =>
                  value && /^[a-z0-9-]+$/.test(value)
                    ? true
                    : 'Lowercase letters, digits and dashes only.',
                admin: { width: '30%' },
              },
              ruleText({
                name: 'name',
                required: true,
                label: 'Name',
                admin: {
                  width: '70%',
                  description:
                    'For example "Generators, pumps and fuel". No contract numbers or values.',
                },
              }),
            ],
          },
          ruleTextarea({ name: 'scope', label: 'Scope' }),
          {
            type: 'row',
            fields: [
              ruleText({
                name: 'won',
                label: 'Won',
                admin: { width: '34%', description: 'For example "Nov 2020".' },
              }),
              ruleText({ name: 'renewed', label: 'Renewed', admin: { width: '33%' } }),
              ruleText({
                name: 'term',
                label: 'Term',
                admin: { width: '33%', description: 'For example "Five years".' },
              }),
            ],
          },
          {
            type: 'row',
            fields: [
              ruleText({
                name: 'pill2020',
                label: 'Pill text in 2020 view',
                admin: { width: '50%' },
              }),
              ruleText({
                name: 'pill2026',
                label: 'Pill text in 2026 view',
                admin: { width: '50%' },
              }),
            ],
          },
        ],
      },
      {
        name: 'story',
        type: 'array',
        label: 'Story by year',
        admin: {
          description:
            'The 2020 / 2026 switch: how many of the three contracts CEMS held that year.',
        },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'year',
                type: 'number',
                required: true,
                min: 2015,
                max: 2100,
                label: 'Year',
                admin: { width: '34%', step: 1 },
              },
              {
                name: 'held',
                type: 'number',
                required: true,
                min: 0,
                label: 'Contracts held',
                admin: { width: '33%', step: 1 },
              },
              {
                name: 'of',
                type: 'number',
                required: true,
                min: 1,
                defaultValue: 3,
                label: 'Out of',
                admin: { width: '33%', step: 1 },
              },
            ],
          },
          ruleText({ name: 'heading', label: 'Heading' }),
          ruleTextarea({ name: 'text', required: true, label: 'Narrative' }),
        ],
      },
      {
        name: 'gantt',
        type: 'array',
        label: 'Contract timeline (bars)',
        admin: {
          description:
            'Real start and end dates. The axis and the "today" marker are worked out from them.',
        },
        fields: [
          ruleText({ name: 'label', required: true, label: 'Label' }),
          ruleText({
            name: 'barText',
            label: 'Text inside the bar',
            admin: {
              description: 'Short, for example "Renewed to 2031". Hidden on small screens.',
            },
          }),
          ruleTextarea({ name: 'scope', label: 'Scope shown when selected' }),
          bullets('points', 'Points shown when selected'),
          {
            type: 'row',
            fields: [
              {
                name: 'start',
                type: 'date',
                required: true,
                label: 'Starts',
                admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } },
              },
              {
                name: 'end',
                type: 'date',
                required: true,
                label: 'Ends',
                admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } },
              },
            ],
          },
        ],
      },
      {
        name: 'stations',
        type: 'array',
        label: 'Route: stations, in order from west to east',
        admin: {
          description:
            'Station order here is the order on the route map. Verify the names against the operator’s official list.',
        },
        fields: [
          ruleText({ name: 'name', required: true, label: 'Station name' }),
          {
            type: 'row',
            fields: [
              {
                name: 'endStation',
                type: 'checkbox',
                label: 'End or depot station',
                defaultValue: false,
                admin: { width: '40%' },
              },
              ruleText({
                name: 'depot',
                label: 'Depot name',
                admin: {
                  width: '60%',
                  description: 'Only for stations with a depot, for example "Hayatabad depot".',
                  condition: (_data, sibling) => sibling?.endStation === true,
                },
              }),
            ],
          },
          bullets('facts', 'Facts shown when selected'),
        ],
      },
      {
        name: 'routeInfo',
        type: 'group',
        label: 'Route panel when nothing is selected',
        fields: [
          ruleText({ name: 'heading', label: 'Heading' }),
          ruleText({ name: 'subheading', label: 'Sub-heading' }),
          bullets('facts', 'Facts'),
        ],
      },
      {
        name: 'routeFacts',
        type: 'array',
        label: 'Route facts',
        fields: [
          ruleText({ name: 'label', required: true, label: 'Label' }),
          ruleText({ name: 'value', required: true, label: 'Value' }),
        ],
      },
    ],
  },
])

export const hotelSection: CollapsibleField = section('Hotel', kindIs('hospitality'), [
  {
    name: 'hotel',
    type: 'group',
    label: 'Florid Hotel page',
    fields: [
      ruleRichText({ name: 'story', label: 'Why CEMS entered hospitality' }),
      ruleTextarea({ name: 'aim', label: 'Our aim' }),
      ruleText({ name: 'solarTitle', label: 'Solar section heading' }),
      ruleRichText({ name: 'solarText', label: 'Solar section text' }),
      ruleText({ name: 'distanceHeading', label: 'Distances: heading' }),
      ruleText({
        name: 'distanceSource',
        label: 'Where the distances come from',
        admin: { description: 'For example "Google Maps, checked January 2026".' },
      }),
      ruleText({
        name: 'distanceNote',
        label: 'Note under the distances',
        admin: {
          description:
            'For example "Times are approximate and change with weather and road conditions."',
        },
      }),
      ruleTextarea({ name: 'visitIntro', label: 'Plan your visit: intro' }),
      {
        name: 'mapsUrl',
        type: 'text',
        label: 'Directions link',
        custom: { ruleExempt: 'link' },
        validate: validateHref,
        admin: { description: 'A Google Maps link. No API key is used.' },
      },
      ruleText({ name: 'enquiryHeading', label: 'Enquiry form heading' }),
      ruleText({ name: 'address', label: 'Hotel address' }),
      bullets('included', 'Included in every stay'),
    ],
  },
])

export const poultrySection: CollapsibleField = section('Poultry', kindIs('poultry'), [
  {
    name: 'farm',
    type: 'group',
    label: 'Poultry page',
    fields: [
      {
        name: 'pillars',
        type: 'array',
        label: 'Approach pillars (three)',
        maxRows: 4,
        fields: [
          ruleText({ name: 'title', required: true, label: 'Title' }),
          ruleTextarea({ name: 'text', required: true, label: 'Text' }),
        ],
      },
      ruleText({ name: 'betweenEyebrow', label: 'Between every flock: small heading' }),
      ruleText({ name: 'betweenHeading', label: 'Between every flock: heading' }),
      bullets(
        'betweenFlocks',
        'Between every flock: steps',
        'Four short steps. Write each as "Name: what happens", for example "Empty: All birds leave the shed together." The part before the colon is shown in bold.',
      ),
      ruleRichText({ name: 'solarText', label: 'Solar section text' }),
      ruleText({
        name: 'teamNote',
        label: 'Team size line',
        admin: { description: 'For example "About 30 people".' },
      }),
      ruleText({
        name: 'teamNoteRole',
        label: 'Team size: what the team is',
        admin: { description: 'For example "Farm and animal health teams".' },
      }),
      {
        type: 'collapsible',
        label: 'Wording that includes numbers',
        admin: {
          initCollapsed: true,
          description:
            'The numbers are added up from the farms. Type {sheds}, {farms}, {birds}, {flocks}, {birdsYear} or {kw} where a number belongs. Add Word for words ({shedsWord} gives "five", {ShedsWord} gives "Five").',
        },
        fields: [
          ruleText({ name: 'heroCaptionTitle', label: 'Photo caption: title' }),
          ruleText({ name: 'heroCaptionText', label: 'Photo caption: text' }),
          {
            name: 'stripLabels',
            type: 'group',
            label: 'Labels under the numbers',
            fields: [
              ruleText({ name: 'sheds', label: 'Sheds' }),
              ruleText({ name: 'farms', label: 'Farms' }),
              ruleText({ name: 'birdsPerFlock', label: 'Birds in each flock' }),
              ruleText({ name: 'flocksPerYear', label: 'Flocks a year' }),
              ruleText({ name: 'birdsPerYear', label: 'Birds a year' }),
              ruleText({ name: 'solar', label: 'Solar power' }),
            ],
          },
          ruleText({ name: 'timelineToday', label: 'Timeline: "Today" line' }),
          ruleText({ name: 'cycleNote', label: 'Under the flock cycle' }),
          ruleText({ name: 'solarTotalNote', label: 'Solar total: note' }),
        ],
      },
    ],
  },
])

export const pageTextSection: CollapsibleField = section(
  'Page text by section',
  kindIs('hospitality', 'poultry'),
  [
    {
      name: 'sections',
      type: 'array',
      label: 'Sections',
      admin: {
        description:
          'The small heading, heading, intro and any extra paragraphs of each section of this page. The key says which section.',
      },
      fields: [
        {
          name: 'key',
          type: 'text',
          required: true,
          label: 'Section key',
          custom: { ruleExempt: 'identifier' },
          validate: (value: string | null | undefined) =>
            value && /^[a-z0-9-]+$/.test(value)
              ? true
              : 'Lowercase letters, digits and dashes only, for example "facilities".',
        },
        ruleText({ name: 'eyebrow', label: 'Small heading above' }),
        ruleText({ name: 'heading', label: 'Heading' }),
        ruleTextarea({ name: 'lead', label: 'Intro paragraph' }),
        {
          name: 'paragraphs',
          type: 'array',
          label: 'Extra paragraphs',
          admin: {
            description:
              'Used in the order the section shows them. Keep the order: for example the first paragraph under "Kalam" is the text above the drive-time buttons and the second is the note under the distances.',
          },
          fields: [ruleTextarea({ name: 'text', required: true, label: 'Paragraph' })],
        },
        {
          name: 'images',
          type: 'array',
          label: 'Photos in this section',
          admin: {
            description:
              'Photos that sit beside the text of this section, in order. Each needs alt text in the Media library.',
          },
          fields: [
            mediaField({ name: 'image', label: 'Photo', required: true }),
            ruleText({ name: 'caption', label: 'Caption (optional)' }),
          ],
        },
      ],
    },
  ],
)

export const seoTab: Tab = {
  label: 'Search and sharing',
  fields: [seoGroup()],
}

/** All kind-specific content in one tab; each part shows only for the businesses it applies to. */
export const sectionsTab: Tab = {
  label: 'Page sections',
  fields: [
    overviewSection,
    servicesSection,
    approachSection,
    flagshipSection,
    mediaSection,
    mapSection,
    journeySection,
    estimatorSection,
    omSection,
    hotelSection,
    poultrySection,
    pageTextSection,
  ],
}
