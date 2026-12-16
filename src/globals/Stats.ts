import type { Field, GlobalConfig } from 'payload'

import { anyone, isAdminOrEditor } from '@/access/roles'
import { ruleOverrideField, ruleText, ruleTextarea } from '@/fields/ruleText'

import { withGlobalHooks } from '@/hooks/withCommonHooks'

import { revalidateGlobal } from './hooks'

/**
 * Single source for every figure that repeats across the site (headcount, journeys, MW...).
 * Pages read a stat by key, so a figure is edited once. Values are numbers; the display string is
 * what the page shows. Each stat records where the number came from.
 */
const KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const statKeyValidator = (
  value: string | null | undefined,
  { data }: { data?: unknown },
): true | string => {
  if (!value || !KEY_PATTERN.test(value))
    return 'Use lowercase words joined by dashes, for example "brt-journeys".'
  const items = ((data as { items?: { key?: string }[] } | undefined)?.items ?? []).filter(
    (item) => item.key === value,
  )
  return items.length > 1 ? 'Another stat already uses this key. Keys must be unique.' : true
}

const itemFields: Field[] = [
  {
    type: 'row',
    fields: [
      {
        name: 'key',
        type: 'text',
        required: true,
        label: 'Key',
        custom: { ruleExempt: 'identifier' },
        validate: statKeyValidator,
        admin: {
          width: '40%',
          description:
            'How pages find this figure, for example "headcount". Do not change once a page uses it.',
        },
      },
      ruleText({
        name: 'label',
        required: true,
        label: 'What it is',
        admin: { width: '60%', description: 'For example "People working at CEMS".' },
      }),
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'value',
        type: 'number',
        required: true,
        label: 'Number',
        admin: { width: '25%', description: 'The plain number, for example 320 or 5.2.' },
      },
      ruleText({
        name: 'unit',
        label: 'Unit',
        admin: { width: '25%', description: 'For example "MW" or "people".' },
      }),
      ruleText({
        name: 'display',
        required: true,
        label: 'As shown on the site',
        admin: {
          width: '50%',
          description: 'For example "320+" or "300M+". Do not write contract values.',
        },
      }),
    ],
  },
  ruleTextarea({
    name: 'source',
    required: true,
    label: 'Where this number comes from',
    admin: {
      description:
        'For example "CEMS HR, January 2026" or "TransPeshawar annual report 2024". If it is not confirmed yet, say so and tick the box below.',
    },
  }),
  {
    name: 'needsConfirmation',
    type: 'checkbox',
    label: 'Waiting for CEMS to confirm',
    defaultValue: false,
    admin: { description: 'Shows a warning on the dashboard until it is cleared.' },
  },
]

export const Stats: GlobalConfig = withGlobalHooks({
  slug: 'stats',
  label: 'Figures (stats)',
  access: { read: anyone, update: isAdminOrEditor },
  admin: {
    group: 'Settings',
    description:
      'Every number that appears on more than one page lives here once. Change it here and every page follows.',
  },
  hooks: { afterChange: [revalidateGlobal('stats')] },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Figures',
      labels: { singular: 'Figure', plural: 'Figures' },
      admin: { initCollapsed: true },
      fields: itemFields,
    },
    ruleOverrideField(),
  ],
})
