import type { Field, GlobalConfig } from 'payload'

import { isAdmin } from '@/access/roles'
import { navigationDefaults as d } from '@/lib/siteDefaults'

import { revalidateGlobal } from './hooks'

const linkFields: Field[] = [
  { name: 'label', type: 'text', required: true },
  {
    name: 'href',
    type: 'text',
    required: true,
    admin: { description: 'A site path such as /about, or a full https:// address.' },
  },
]

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation',
  admin: { group: 'Settings' },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [revalidateGlobal('navigation')] },
  fields: [
    {
      name: 'leadingLinks',
      type: 'array',
      label: 'Header links before Businesses',
      maxRows: 5,
      defaultValue: d.leadingLinks,
      fields: linkFields,
    },
    { name: 'businessesLabel', type: 'text', required: true, defaultValue: d.businessesLabel },
    {
      name: 'businessMenu',
      type: 'array',
      label: 'Businesses dropdown (also the footer Businesses column)',
      maxRows: 8,
      defaultValue: d.businessMenu,
      fields: [
        ...linkFields,
        {
          name: 'logoKey',
          type: 'select',
          required: true,
          options: [
            { label: 'Energy', value: 'energy' },
            { label: 'MEP', value: 'mep' },
            { label: 'O&M', value: 'om' },
            { label: 'Hospitality', value: 'hospitality' },
            { label: 'Poultry', value: 'poultry' },
          ],
        },
        { name: 'subtitle', type: 'text', required: true },
      ],
    },
    {
      name: 'trailingLinks',
      type: 'array',
      label: 'Header links after Businesses',
      maxRows: 5,
      defaultValue: d.trailingLinks,
      fields: linkFields,
    },
    {
      name: 'cta',
      type: 'group',
      label: 'Header button',
      fields: [
        { name: 'label', type: 'text', required: true, defaultValue: d.cta.label },
        { name: 'href', type: 'text', required: true, defaultValue: d.cta.href },
      ],
    },
    {
      name: 'footerCompanyLinks',
      type: 'array',
      label: 'Footer "Company" column',
      maxRows: 8,
      defaultValue: d.footerCompanyLinks,
      fields: linkFields,
    },
  ],
}
