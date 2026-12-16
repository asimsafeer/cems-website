import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrEditor, publishedOrStaff, staffFieldAccess } from '@/access/roles'
import {
  requirePdfUnderLimit,
  requireRedactionToPublish,
  stampRedactionReviewer,
} from '@/hooks/documentHooks'
import { withCollectionHooks } from '@/hooks/withCommonHooks'

import { draftVersions } from './shared'

export const Documents = withCollectionHooks<CollectionConfig>({
  slug: 'documents',
  access: {
    read: publishedOrStaff,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  versions: draftVersions(),
  admin: {
    group: 'Projects and documents',
    useAsTitle: 'title',
    defaultColumns: ['title', 'project', 'type', 'redactionChecked', '_status'],
    listSearchableFields: ['title', 'issuer'],
    description:
      'Work orders, task orders and certificates, shown on the Projects page. Only upload redacted PDFs. A document cannot be published until a reviewer has ticked "Redaction checked".',
  },
  defaultSort: '-updatedAt',
  hooks: {
    beforeChange: [stampRedactionReviewer, requireRedactionToPublish, requirePdfUnderLimit],
  },
  upload: {
    // Metadata can be imported before the redacted PDF exists; publishing requires the file.
    filesRequiredOnCreate: false,
    mimeTypes: ['application/pdf'],
  },
  fields: [
    {
      type: 'ui',
      name: 'redactionBanner',
      admin: { components: { Field: '@/components/admin/RedactionBanner#RedactionBanner' } },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Title',
      admin: {
        description:
          'For example "Work order: Jinnah Medical Hospital". No contract or PO numbers.',
      },
    },
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      required: true,
      label: 'Project',
      admin: {
        description:
          'The project this document belongs to. It is linked by record, never matched by title.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'work-order',
          options: [
            { label: 'Work order', value: 'work-order' },
            { label: 'Task order', value: 'task-order' },
            { label: 'Certificate', value: 'certificate' },
          ],
          admin: { width: '34%' },
        },
        {
          name: 'issuer',
          type: 'text',
          label: 'Issued by',
          admin: { width: '33%', description: 'For example "UNHCR".' },
        },
        {
          name: 'issuedMonth',
          type: 'date',
          label: 'Month issued',
          admin: { width: '33%', date: { pickerAppearance: 'monthOnly' } },
        },
      ],
    },
    {
      name: 'pageCount',
      type: 'number',
      min: 1,
      label: 'Pages',
      admin: { step: 1, description: 'Shown next to the file size.' },
    },
    {
      name: 'redactionChecked',
      type: 'checkbox',
      label: 'Redaction checked',
      defaultValue: false,
      admin: {
        description:
          'Tick only after reading every page against the redaction checklist: no contract values, PO or agreement numbers, personal names and signatures that are not needed, personal emails or phone numbers, bank details or old addresses. Your name and the time are recorded.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'redactionCheckedBy',
          type: 'relationship',
          relationTo: 'users',
          label: 'Checked by',
          access: { create: () => false, update: () => false },
          admin: {
            readOnly: true,
            width: '50%',
            condition: (_data, sibling) => sibling?.redactionChecked === true,
          },
        },
        {
          name: 'redactionCheckedAt',
          type: 'date',
          label: 'Checked at',
          access: { create: () => false, update: () => false },
          admin: {
            readOnly: true,
            width: '50%',
            condition: (_data, sibling) => sibling?.redactionChecked === true,
          },
        },
      ],
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Internal notes (staff only)',
      access: { read: staffFieldAccess, create: staffFieldAccess, update: staffFieldAccess },
      admin: { description: 'For example what was redacted. Not shown on the website.' },
    },
  ],
})
