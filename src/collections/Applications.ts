import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrViewer, never } from '@/access/roles'

/** Submitted data cannot be edited afterwards, not even through the API. Only status and notes change. */
const lockedOnUpdate = { update: () => false }

/**
 * Job applications from the Careers form. The CV file itself is held in private storage chosen in
 * Phase 8; only its reference is stored here, never a public URL.
 */
export const Applications: CollectionConfig = {
  slug: 'applications',
  labels: { singular: 'Job application', plural: 'Job applications' },
  access: {
    read: isAdminOrViewer,
    create: never,
    update: isAdminOrViewer,
    delete: isAdmin,
  },
  admin: {
    group: 'Enquiries',
    useAsTitle: 'name',
    components: { beforeListTable: ['@/components/admin/ApplicationExport#ApplicationExport'] },
    defaultColumns: ['reference', 'name', 'email', 'jobTitle', 'status', 'createdAt'],
    listSearchableFields: ['reference', 'name', 'email', 'jobTitle'],
    description:
      'Applications from the Careers page. Contains personal data: do not export or forward it casually.',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'reference',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Reference',
      access: lockedOnUpdate,
      admin: { readOnly: true, position: 'sidebar', description: 'Shown to the applicant.' },
    },
    {
      name: 'fingerprint',
      type: 'text',
      index: true,
      access: { read: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'cvLink',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/CvLink#CvLink' } },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'Shortlisted', value: 'shortlisted' },
        { label: 'Interview', value: 'interview' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Hired', value: 'hired' },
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
          name: 'email',
          type: 'email',
          required: true,
          label: 'Email',
          access: lockedOnUpdate,
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Phone',
      access: lockedOnUpdate,
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'job',
          type: 'relationship',
          relationTo: 'jobs',
          label: 'Job',
          access: lockedOnUpdate,
          admin: {
            readOnly: true,
            width: '50%',
            description: 'Empty if the job was removed or for an open application.',
          },
        },
        {
          name: 'jobTitle',
          type: 'text',
          label: 'Job title when applied',
          access: lockedOnUpdate,
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    {
      name: 'coverNote',
      type: 'textarea',
      label: 'Cover note or link to CV',
      access: lockedOnUpdate,
      admin: { readOnly: true },
    },
    {
      name: 'cv',
      type: 'group',
      label: 'CV',
      admin: { description: 'PDF, 5 MB at most. Stored privately; open it from here only.' },
      fields: [
        {
          name: 'filename',
          type: 'text',
          label: 'File name',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'mimeType',
          type: 'text',
          label: 'Type',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'size',
          type: 'number',
          label: 'Size (bytes)',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'storageKey',
          type: 'text',
          label: 'Storage key',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
      ],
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
          label: 'Agreed to data being held',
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
          name: 'lastError',
          type: 'text',
          label: 'Last error',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'notificationSent',
          type: 'checkbox',
          label: 'Email to HR sent',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'autoReplySent',
          type: 'checkbox',
          label: 'Auto-reply sent',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
        {
          name: 'attempts',
          type: 'number',
          defaultValue: 0,
          label: 'Delivery attempts',
          access: lockedOnUpdate,
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'source',
      type: 'group',
      label: 'Technical details',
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
      ],
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Notes',
      admin: { description: 'For the hiring team only.' },
    },
  ],
}
