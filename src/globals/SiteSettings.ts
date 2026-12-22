import type { GlobalConfig } from 'payload'

import { isAdmin } from '@/access/roles'
import { validateHref } from '@/fields/linkField'
import { siteSettingsDefaults as d } from '@/lib/siteDefaults'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: () => true, update: isAdmin },
  fields: [
    { name: 'companyName', type: 'text', required: true, defaultValue: d.companyName },
    {
      name: 'shortName',
      type: 'text',
      required: true,
      defaultValue: d.shortName,
      admin: { description: 'Used in alt text and the copyright line.' },
    },
    {
      name: 'addressLines',
      type: 'textarea',
      required: true,
      defaultValue: d.addressLines,
      admin: { description: 'One line per row.' },
    },
    { name: 'email', type: 'email', required: true, defaultValue: d.email },
    { name: 'phoneDisplay', type: 'text', required: true, defaultValue: d.phoneDisplay },
    {
      name: 'phoneHref',
      type: 'text',
      required: true,
      defaultValue: d.phoneHref,
      admin: { description: 'International format for the tel: link, for example +92917086780.' },
    },
    { name: 'locationLine', type: 'text', required: true, defaultValue: d.locationLine },
    {
      name: 'officeHours',
      type: 'text',
      label: 'Office hours',
      admin: {
        description:
          'Optional, for example "Monday to Friday, 9 am to 5 pm". Shown on the Contact page when filled in.',
      },
    },
    {
      name: 'whatsapp',
      type: 'text',
      label: 'WhatsApp number',
      admin: {
        description: 'Optional. International format for the link, for example +923001234567.',
      },
    },
    {
      name: 'directionsUrl',
      type: 'text',
      label: 'Directions link',
      validate: validateHref,
      admin: { description: 'Optional Google Maps link for "Get directions". No API key is used.' },
    },
    {
      name: 'hrEmail',
      type: 'email',
      label: 'Address for job applications',
      admin: {
        description:
          'Where new job applications are sent (a link to the application, never the CV itself). Empty uses the main email address.',
      },
    },
    {
      name: 'adminAlertEmail',
      type: 'email',
      label: 'Address for delivery alerts',
      admin: {
        description:
          'Told when an enquiry is saved but its emails could not be sent. Empty uses the main email address.',
      },
    },
    {
      name: 'retentionMonths',
      type: 'number',
      label: 'Keep enquiries and applications for (months)',
      defaultValue: 24,
      min: 1,
      max: 120,
      admin: {
        step: 1,
        description:
          'Older enquiries and applications, and any CV files, are deleted automatically.',
      },
    },
    {
      name: 'socials',
      type: 'array',
      maxRows: 3,
      admin: { description: 'LinkedIn, Facebook and Instagram only.' },
      defaultValue: d.socials,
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
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'florid',
      type: 'group',
      label: 'Florid Hotel Kalam (footer column)',
      fields: [
        { name: 'title', type: 'text', required: true, defaultValue: d.florid.title },
        { name: 'pageLabel', type: 'text', required: true, defaultValue: d.florid.pageLabel },
        { name: 'pageHref', type: 'text', required: true, defaultValue: d.florid.pageHref },
        { name: 'websiteLabel', type: 'text', required: true, defaultValue: d.florid.websiteLabel },
        { name: 'websiteUrl', type: 'text', required: true, defaultValue: d.florid.websiteUrl },
        { name: 'phoneDisplay', type: 'text', required: true, defaultValue: d.florid.phoneDisplay },
        { name: 'phoneHref', type: 'text', required: true, defaultValue: d.florid.phoneHref },
        { name: 'email', type: 'email', required: true, defaultValue: d.florid.email },
      ],
    },
  ],
}
