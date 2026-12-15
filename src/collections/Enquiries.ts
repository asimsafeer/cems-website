import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrViewer, never } from '@/access/roles'

/** Submitted data cannot be edited afterwards, not even through the API. Only status and notes change. */
const lockedOnUpdate = { update: () => false }

/** Business choices on the Contact form. Order matches the form. */
export const ENQUIRY_BUSINESSES = [
  { label: 'CEMS Energy', value: 'energy' },
  { label: 'CEMS MEP', value: 'mep' },
  { label: 'CEMS O&M', value: 'om' },
  { label: 'Florid Hotel Kalam', value: 'hospitality' },
  { label: 'CEMS Poultry', value: 'poultry' },
  { label: 'Not sure', value: 'unsure' },
]

export const ENQUIRY_TYPES = [
  { label: 'New project', value: 'project' },
  { label: 'Partnership or frame agreement', value: 'partnership' },
  { label: 'Supply or purchase', value: 'supply' },
  { label: 'Hotel booking', value: 'hotel' },
  { label: 'Careers', value: 'careers' },
  { label: 'Something else', value: 'other' },
]

/**
 * Submissions from the Contact and hotel forms. Created only by the server action (Local API with
 * overrideAccess); nobody can create one through the API. Read by admins and viewers only.
 */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  access: {
    read: isAdminOrViewer,
    create: never,
    update: isAdminOrViewer,
    delete: isAdmin,
  },
  admin: {
    group: 'Enquiries',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'business', 'type', 'status', 'createdAt'],
    listSearchableFields: ['name', 'email', 'organisation', 'message'],
    description:
      'Messages from the website forms. Change the status and add notes; the sender’s details are read-only.',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'In progress', value: 'in-progress' },
        { label: 'Replied', value: 'replied' },
        { label: 'Closed', value: 'closed' },
        { label: 'Spam', value: 'spam' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Name',
          access: lockedOnUpdate,
          admin: { readOnly: true, width: '50%' },
        },
        {
          name: 'organisation',
          type: 'text',
          label: 'Organisation',
          access: lockedOnUpdate,
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'email',
          type: 'email',
          required: true,
          label: 'Email',
          access: lockedOnUpdate,
          admin: { readOnly: true, width: '50%' },
        },
        {
          name: 'phone',
          type: 'text',
          label: 'Phone',
          access: lockedOnUpdate,
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'business',
          type: 'select',
          required: true,
          options: ENQUIRY_BUSINESSES,
          label: 'Business of interest',
          access: lockedOnUpdate,
          admin: { readOnly: true, width: '50%' },
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          options: ENQUIRY_TYPES,
          label: 'Enquiry type',
          access: lockedOnUpdate,
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
      label: 'Message',
      access: lockedOnUpdate,
      admin: { readOnly: true },
    },
    {
      name: 'hotel',
      type: 'group',
      label: 'Hotel details',
      admin: {
        condition: (_data, sibling) =>
          sibling?.type === 'hotel' || sibling?.business === 'hospitality',
      },
      fields: [
        {
          name: 'checkIn',
          type: 'date',
          label: 'Check in',
          access: lockedOnUpdate,
          admin: { readOnly: true, date: { pickerAppearance: 'dayOnly' } },
        },
        {
          name: 'checkOut',
          type: 'date',
          label: 'Check out',
          access: lockedOnUpdate,
          admin: { readOnly: true, date: { pickerAppearance: 'dayOnly' } },
        },
        {
          name: 'guests',
          type: 'number',
          label: 'Guests',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'roomType',
          type: 'text',
          label: 'Room type',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'estimate',
      type: 'textarea',
      label: 'Solar estimate sent with the form',
      access: lockedOnUpdate,
      admin: {
        readOnly: true,
        description: 'Filled when the visitor came from the Energy solar estimator.',
      },
    },
    {
      name: 'consent',
      type: 'group',
      label: 'Consent',
      fields: [
        {
          name: 'given',
          type: 'checkbox',
          required: true,
          label: 'Agreed to be contacted',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'at',
          type: 'date',
          required: true,
          label: 'Agreed at',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'delivery',
      type: 'group',
      label: 'Email delivery',
      admin: {
        description:
          'Whether the notification and the auto-reply went out. The enquiry is saved either way.',
      },
      fields: [
        {
          name: 'state',
          type: 'select',
          defaultValue: 'pending',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Sent', value: 'sent' },
            { label: 'Failed', value: 'failed' },
          ],
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'attempts',
          type: 'number',
          defaultValue: 0,
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'lastError',
          type: 'text',
          label: 'Last error',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'sentAt',
          type: 'date',
          label: 'Sent at',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'source',
      type: 'group',
      label: 'Technical details',
      admin: { description: 'For spam checks. The address is stored only as a one-way hash.' },
      fields: [
        {
          name: 'ipHash',
          type: 'text',
          label: 'IP hash',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'userAgent',
          type: 'text',
          label: 'Browser',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'page',
          type: 'text',
          label: 'Form page',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Notes',
      admin: { description: 'For the team. Never shown to the sender.' },
    },
  ],
}
