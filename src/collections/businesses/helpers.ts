import type { Field, GroupField, Where } from 'payload'

import { validateHref } from '@/fields/linkField'
import { ruleText, ruleTextarea } from '@/fields/ruleText'
import { iconKeys, kindIconOptions, KIND_ICON_SET } from '@/icons/registry'

/** True for the three businesses that share the full page template. */
export const isStandard = (data: Record<string, unknown> | undefined): boolean =>
  data?.kind === 'energy' || data?.kind === 'mep' || data?.kind === 'om'

export const kindIs =
  (...kinds: string[]) =>
  (data: Record<string, unknown> | undefined): boolean =>
    kinds.includes(String(data?.kind))

/** Eyebrow, heading and lead for one page section. */
export const sectionCopy = (name: string, label: string): GroupField => ({
  name,
  type: 'group',
  label,
  fields: [
    ruleText({ name: 'eyebrow', label: 'Small heading above (eyebrow)' }),
    ruleText({ name: 'heading', label: 'Heading' }),
    ruleTextarea({ name: 'lead', label: 'Intro paragraph' }),
    ruleText({
      name: 'navLabel',
      label: 'Link text in the "On this page" row',
      admin: { description: 'Short. Leave empty to use the small heading above.' },
    }),
  ],
})

/** Button text and destination. */
export const buttonFields = (name: string, label: string): GroupField => ({
  name,
  type: 'group',
  label,
  admin: { hideGutter: true },
  fields: [
    {
      type: 'row',
      fields: [
        ruleText({ name: 'label', label: 'Button text', admin: { width: '40%' } }),
        {
          name: 'href',
          type: 'text',
          label: 'Link',
          custom: { ruleExempt: 'link' },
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

/**
 * Icon for a service or "who we serve" card. The stored value is a key in the business's own icon
 * set (Energy, MEP or O&M); the form only offers that set, and the server rejects keys from another.
 */
export const kindIconField = (name = 'icon'): Field => ({
  name,
  type: 'select',
  label: 'Icon',
  required: true,
  options: kindIconOptions(),
  custom: { iconSets: KIND_ICON_SET },
  validate: (value: unknown, { data }: { data?: unknown }) => {
    const kind = String((data as { kind?: string } | undefined)?.kind ?? '')
    const set = KIND_ICON_SET[kind]
    if (!value) return 'Pick an icon.'
    if (!set) return true
    return iconKeys(set).includes(String(value))
      ? true
      : `That icon belongs to another business. Pick one from the ${kind.toUpperCase()} set.`
  },
  admin: {
    description: 'Pick by name. Only icons for this business are meant to be used.',
    components: { Field: '@/components/admin/KindIconSelect#KindIconSelect' },
  },
})

/** Milestones for this business only, so the journey cannot show another business's history. */
export const milestonesForBusiness = ({ id }: { id?: number | string }): Where | boolean =>
  id ? { business: { equals: id } } : { business: { exists: true } }
