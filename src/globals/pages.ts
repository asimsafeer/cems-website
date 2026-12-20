import type { Field, GlobalConfig, GroupField, TextFieldSingleValidation } from 'payload'

import { anyone, isAdminOrEditor } from '@/access/roles'
import { validateHref } from '@/fields/linkField'
import { mediaField } from '@/fields/mediaField'
import { seoGroup } from '@/fields/seo'
import { withGlobalHooks } from '@/hooks/withCommonHooks'
import { iconField } from '@/fields/icon'

import { draftVersionsForGlobal, PROVINCES } from './shared'

/**
 * Page globals: the copy that belongs to one page but not to a collection (hero text, section
 * headings, call-to-action bands, SEO). Nothing here is rendered until Phases 4 to 8.
 */

const button = (name: string, label: string): GroupField => ({
  name,
  type: 'group',
  label,
  admin: { hideGutter: true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', label: 'Button text', admin: { width: '40%' } },
        {
          name: 'href',
          type: 'text',
          label: 'Link',
          validate: validateHref,
          admin: {
            width: '60%',
            description: 'A site path such as /contact, or a full https:// address.',
          },
        },
      ],
    },
  ],
})

const section = (name: string, label: string, extra: Field[] = []): GroupField => ({
  name,
  type: 'group',
  label,
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small heading above (eyebrow)' },
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'lead', type: 'textarea', label: 'Intro paragraph' },
    ...extra,
  ],
})

const hero = (extra: Field[] = []): GroupField => ({
  name: 'hero',
  type: 'group',
  label: 'Top of the page',
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small heading above (eyebrow)' },
    { name: 'title', type: 'text', required: true, label: 'Heading' },
    {
      name: 'titleAccent',
      type: 'text',
      label: 'Heading: highlighted ending',
      admin: {
        description:
          'Optional. Shown in orange straight after the heading, for example "keep it running."',
      },
    },
    { name: 'lead', type: 'textarea', label: 'Intro paragraph' },
    button('primaryButton', 'First button'),
    button('secondaryButton', 'Second button'),
    ...extra,
  ],
})

const ctaBand = (name = 'cta'): GroupField => ({
  name,
  type: 'group',
  label: 'Call to action band',
  fields: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'text', type: 'textarea', label: 'Text' },
    button('button', 'Button'),
  ],
})

const validateStatKey: TextFieldSingleValidation = async (value, { req }) => {
  if (!value) return 'Pick a figure key from Settings, Figures.'
  const stats = await req.payload.findGlobal({
    slug: 'stats',
    depth: 0,
    overrideAccess: true,
    req,
  })
  return (stats.items ?? []).some((item) => item.key === value)
    ? true
    : `No figure with the key "${value}" in Settings, Figures.`
}

/** Pick a figure from the Stats global by key. The key must exist there. */
const statRef = (name: string, label: string): Field => ({
  name,
  type: 'group',
  label,
  admin: { hideGutter: true },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'stat',
          type: 'text',
          required: true,
          label: 'Figure key',
          validate: validateStatKey,
          admin: { width: '50%', description: 'The key of a figure in Settings, Figures.' },
        },
        {
          name: 'label',
          type: 'text',
          label: 'Caption (optional)',
          admin: { width: '50%', description: 'Overrides the figure’s own label on this page.' },
        },
      ],
    },
  ],
})

const pageGlobal = (
  config: Pick<GlobalConfig, 'slug' | 'label' | 'fields'> & { description: string },
): GlobalConfig =>
  withGlobalHooks({
    slug: config.slug,
    label: config.label,
    access: { read: anyone, update: isAdminOrEditor },
    admin: { group: 'Pages', description: config.description },
    versions: draftVersionsForGlobal(),
    fields: [...config.fields, seoGroup()],
  })

export const Home = pageGlobal({
  slug: 'home',
  label: 'Home page',
  description:
    'Copy on the Home page. Projects, recognition, clients and figures come from their own lists.',
  fields: [
    hero(),
    {
      name: 'slides',
      type: 'array',
      label: 'Hero slides',
      maxRows: 5,
      admin: { description: 'The rotating pictures at the top. Each needs alt text in Media.' },
      fields: [
        mediaField({ name: 'image', label: 'Image', required: true }),
        { name: 'title', type: 'text', required: true, label: 'Heading' },
        { name: 'caption', type: 'text', label: 'Caption' },
      ],
    },
    section('businesses', 'Our five businesses'),
    {
      name: 'figures',
      type: 'array',
      label: 'CEMS in numbers',
      maxRows: 6,
      admin: { description: 'Figures come from Settings, Figures.' },
      fields: [statRef('figure', 'Figure')],
    },
    section('numbersHeading', 'CEMS in numbers: heading'),
    section('who', 'Who we are'),
    mediaField({ name: 'whoImage', label: 'Who we are: image' }),
    button('whoLink', 'Who we are: link'),
    section('projects', 'Selected projects', [button('button', 'Link to all projects')]),
    {
      name: 'spotlight',
      type: 'group',
      label: 'Spotlight band',
      fields: [
        { name: 'eyebrow', type: 'text', label: 'Small heading above' },
        { name: 'heading', type: 'text', label: 'Heading' },
        { name: 'text', type: 'textarea', label: 'Text' },
        mediaField({ name: 'image', label: 'Background image' }),
        {
          name: 'figures',
          type: 'array',
          label: 'Counters',
          maxRows: 4,
          fields: [statRef('figure', 'Figure')],
        },
        button('button', 'Link'),
      ],
    },
    section('ventures', 'Businesses we own and run', [
      {
        name: 'items',
        type: 'array',
        label: 'The businesses we own and run',
        maxRows: 4,
        admin: {
          description:
            'One card each. The picture, logo and link come from the business itself; the words below are the card text.',
        },
        fields: [
          {
            name: 'business',
            type: 'relationship',
            relationTo: 'businesses',
            required: true,
            label: 'Business',
          },
          {
            name: 'title',
            type: 'text',
            label: 'Card heading',
            admin: { description: 'Optional. Leave empty to use the business name.' },
          },
          { name: 'text', type: 'textarea', required: true, label: 'Card text' },
        ],
      },
    ]),
    section('recognition', 'Recognition'),
    section('clients', 'Clients'),
    section('sdgs', 'Sustainable Development Goals'),
    ctaBand(),
  ],
})

export const About = pageGlobal({
  slug: 'about',
  label: 'About page',
  description:
    'Copy on the About page, including the one list of company values used on About and Home.',
  fields: [
    hero(),
    {
      name: 'figures',
      type: 'array',
      label: 'Hero figures',
      maxRows: 4,
      fields: [statRef('figure', 'Figure')],
    },
    {
      name: 'who',
      type: 'group',
      label: 'Who we are',
      fields: [
        { name: 'eyebrow', type: 'text', label: 'Small heading above' },
        { name: 'heading', type: 'text', label: 'Heading' },
        { name: 'intro', type: 'textarea', label: 'Opening line' },
        {
          name: 'paragraphs',
          type: 'array',
          label: 'Story paragraphs',
          fields: [{ name: 'text', type: 'textarea', required: true, label: 'Paragraph' }],
        },
        { name: 'visionHeading', type: 'text', label: 'Vision heading' },
        { name: 'vision', type: 'textarea', label: 'Vision' },
        { name: 'missionHeading', type: 'text', label: 'Mission heading' },
        { name: 'missionIntro', type: 'text', label: 'Mission introduction' },
        {
          name: 'mission',
          type: 'array',
          label: 'Mission points',
          fields: [{ name: 'text', type: 'text', required: true, label: 'Point' }],
        },
      ],
    },
    section('valuesSection', 'Our values: heading'),
    {
      name: 'values',
      type: 'array',
      label: 'Company values (one list for About and Home)',
      admin: { description: 'Tick "Show on Home" for the ones the Home page should show.' },
      fields: [
        iconField('value'),
        { name: 'title', type: 'text', required: true, label: 'Value' },
        { name: 'text', type: 'textarea', required: true, label: 'Description' },
        { name: 'example', type: 'text', label: 'Example in practice' },
        { name: 'showOnHome', type: 'checkbox', label: 'Show on Home', defaultValue: false },
      ],
    },
    section('businesses', 'Our businesses'),
    section('journey', 'Our journey'),
    {
      ...section('outreach', 'Our outreach'),
      admin: {
        description:
          'Write {areas} where the number of outreach areas should appear (for example "in {areas} areas"). It is counted from Locations, so it is never out of date.',
      },
    },
    {
      name: 'provinces',
      type: 'array',
      label: 'Province summaries',
      admin: { description: 'Shown when a province is selected on the map.' },
      fields: [
        { name: 'province', type: 'select', required: true, options: PROVINCES },
        { name: 'summary', type: 'textarea', required: true, label: 'Summary' },
      ],
    },
    section('impactSection', 'Our impact: heading'),
    {
      name: 'impact',
      type: 'array',
      label: 'Impact figures',
      admin: {
        description: 'The eight figures. Each can be tagged with the business that delivers it.',
      },
      fields: [
        statRef('figure', 'Figure'),
        { name: 'business', type: 'relationship', relationTo: 'businesses', label: 'Business' },
      ],
    },
    {
      name: 'sdgContributions',
      type: 'array',
      label: 'How we contribute to each goal',
      fields: [
        { name: 'sdg', type: 'relationship', relationTo: 'sdgs', required: true, label: 'Goal' },
        { name: 'text', type: 'textarea', required: true, label: 'Contribution' },
        { name: 'business', type: 'relationship', relationTo: 'businesses', label: 'Delivered by' },
      ],
    },
    {
      name: 'defaultSdg',
      type: 'relationship',
      relationTo: 'sdgs',
      label: 'Goal selected when the page loads',
    },
    ctaBand(),
  ],
})

export const TeamPage = pageGlobal({
  slug: 'team-page',
  label: 'Team page',
  description: 'Copy on the Team page. People and units come from their own lists.',
  fields: [
    hero(),
    {
      name: 'figures',
      type: 'array',
      label: 'Hero figures',
      maxRows: 4,
      fields: [statRef('figure', 'Figure')],
    },
    section('leadership', 'Leadership'),
    { name: 'director', type: 'relationship', relationTo: 'people', label: 'Director' },
    { name: 'ceo', type: 'relationship', relationTo: 'people', label: 'CEO' },
    section('organogram', 'Organogram'),
    section('everyone', 'Everyone at CEMS'),
    ctaBand('join'),
  ],
})

export const ContactPage = pageGlobal({
  slug: 'contact-page',
  label: 'Contact page',
  description:
    'Copy on the Contact page. Address, phone, email and social links are in Settings, Site settings.',
  fields: [
    hero(),
    {
      name: 'quickCards',
      type: 'group',
      label: 'Quick cards (call, email, visit)',
      fields: [
        { name: 'callLabel', type: 'text', label: 'Call: heading' },
        { name: 'emailLabel', type: 'text', label: 'Email: heading' },
        { name: 'visitLabel', type: 'text', label: 'Visit: heading' },
        { name: 'directionsLabel', type: 'text', label: 'Directions link text' },
      ],
    },
    section('form', 'Enquiry form'),
    {
      name: 'guidance',
      type: 'array',
      label: 'Guidance above the message box',
      admin: {
        description:
          'One line per business of interest, for example what to include in the message.',
      },
      fields: [
        {
          name: 'business',
          type: 'select',
          required: true,
          options: [
            { label: 'CEMS Energy', value: 'energy' },
            { label: 'CEMS MEP', value: 'mep' },
            { label: 'CEMS O&M', value: 'om' },
            { label: 'Florid Hotel Kalam', value: 'hospitality' },
            { label: 'CEMS Poultry', value: 'poultry' },
            { label: 'Not sure', value: 'unsure' },
            { label: 'Careers', value: 'careers' },
          ],
        },
        { name: 'text', type: 'textarea', required: true, label: 'Guidance' },
        {
          name: 'subject',
          type: 'text',
          label: 'Email subject for the team',
          admin: {
            description:
              'Subject of the notification email for this business, for example "New CEMS Energy enquiry".',
          },
        },
        {
          name: 'messagePlaceholder',
          type: 'text',
          label: 'Hint inside the message box',
        },
      ],
    },
    {
      name: 'autoReplyWording',
      type: 'textarea',
      label: 'Auto-reply: what happens next',
      admin: {
        description:
          'Added to the confirmation email, for example how soon the team replies. Leave empty to say nothing about timing.',
      },
    },
    { name: 'successMessage', type: 'textarea', label: 'Message shown after sending' },
    { name: 'errorMessage', type: 'textarea', label: 'Message shown if sending fails' },
    section('social', 'Follow us'),
    {
      name: 'socialCards',
      type: 'array',
      label: 'Social cards',
      maxRows: 3,
      admin: {
        description:
          'One card each for LinkedIn, Facebook and Instagram. The links are in Settings.',
      },
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: [
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'Instagram', value: 'instagram' },
          ],
        },
        { name: 'handle', type: 'text', label: 'Name or handle shown' },
        { name: 'text', type: 'text', label: 'One line about what is posted' },
      ],
    },
    section('hotel', 'Florid Hotel card'),
    section('faq', 'Questions'),
  ],
})

export const ProjectsPage = pageGlobal({
  slug: 'projects-page',
  label: 'Projects page',
  description:
    'Copy on the Projects page. Projects, case studies and documents come from their own lists.',
  fields: [
    hero(),
    {
      name: 'figures',
      type: 'array',
      label: 'Hero figures',
      maxRows: 4,
      fields: [statRef('figure', 'Figure')],
    },
    {
      name: 'portfolio',
      type: 'group',
      label: 'Portfolio panel (next to the heading)',
      fields: [
        { name: 'eyebrow', type: 'text', label: 'Small heading above (eyebrow)' },
        {
          name: 'totalLabel',
          type: 'text',
          label: 'Caption under the total',
          admin: {
            description:
              'The total itself is counted from the projects. You may write {total} to place it inside a sentence.',
          },
        },
        {
          name: 'note',
          type: 'textarea',
          label: 'Note under the business buttons',
          admin: { description: 'Do not write numbers that change with the projects.' },
        },
      ],
    },
    section('clients', 'Clients'),
    section('caseStudies', 'Case studies'),
    section('explorer', 'Explorer'),
    section('documents', 'Work orders and certificates', [
      {
        name: 'browseLabel',
        type: 'text',
        label: 'Button text that jumps here',
        admin: { description: 'Shown in the closing band only while a document is published.' },
      },
    ]),
    section('growth', 'Growth', [
      {
        name: 'regionsHeading',
        type: 'text',
        label: 'Heading above the region bars',
      },
    ]),
    {
      name: 'growthCaveat',
      type: 'textarea',
      label: 'Note under the growth chart',
      admin: {
        description:
          'You may write {missing} and {total}: they are counted from the projects. Leave empty to show no note.',
      },
    },
    section('recognition', 'Recognition', [button('button', 'Button')]),
    ctaBand(),
  ],
})

export const CareersPage = pageGlobal({
  slug: 'careers-page',
  label: 'Careers page',
  description: 'Copy on the Careers page. Open positions come from Jobs.',
  fields: [
    hero(),
    { name: 'intro', type: 'richText', label: 'Why work at CEMS' },
    section('roles', 'Open positions'),
    { name: 'noRolesText', type: 'textarea', label: 'Text when there are no open positions' },
    section('apply', 'How to apply'),
    {
      name: 'successMessage',
      type: 'textarea',
      label: 'Message after an application is sent',
      admin: { description: 'Shown with the reference number. Say what happens next.' },
    },
    {
      name: 'errorMessage',
      type: 'textarea',
      label: 'Message when sending fails',
    },
    {
      name: 'autoReplyWording',
      type: 'textarea',
      label: 'Confirmation email wording',
      admin: {
        description:
          'Added to the email the applicant receives, for example how long a reply takes. Leave empty to say nothing about timing.',
      },
    },
    ctaBand(),
  ],
})

export const PrivacyPage = pageGlobal({
  slug: 'privacy-page',
  label: 'Privacy page',
  description: 'The privacy notice. Reviewed by CEMS before it is published.',
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Title' },
    {
      name: 'updated',
      type: 'date',
      label: 'Last updated',
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    { name: 'body', type: 'richText', label: 'Text' },
  ],
})
