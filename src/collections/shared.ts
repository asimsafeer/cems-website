import type { CollectionConfig, Field, GlobalConfig } from 'payload'

import { anyone, isAdmin, isAdminOrEditor, publishedOrStaff } from '@/access/roles'

/** Read: everyone. Write: admin and editor. For lookup lists with nothing sensitive in them. */
export const publicListAccess: NonNullable<CollectionConfig['access']> = {
  read: anyone,
  create: isAdminOrEditor,
  update: isAdminOrEditor,
  delete: isAdminOrEditor,
}

/** Read: published only for the public, everything for staff. Write: admin and editor. */
export const draftAccess: NonNullable<CollectionConfig['access']> = {
  read: publishedOrStaff,
  create: isAdminOrEditor,
  update: isAdminOrEditor,
  delete: isAdminOrEditor,
}

/** Like `draftAccess` but only admins may delete (businesses are referenced everywhere). */
export const draftAccessAdminDelete: NonNullable<CollectionConfig['access']> = {
  ...draftAccess,
  delete: isAdmin,
}

/** Globals: public read, admin and editor write. */
export const globalAccess: NonNullable<GlobalConfig['access']> = {
  read: anyone,
  update: isAdminOrEditor,
}

type VersionsOptions = { autosave?: boolean }

/** Drafts with 25 stored versions, scheduled publish through the jobs queue, optional autosave. */
export const draftVersions = ({ autosave = false }: VersionsOptions = {}) => ({
  drafts: {
    ...(autosave ? { autosave: { interval: 2000 } } : {}),
    schedulePublish: true,
  },
  maxPerDoc: 25,
})

/** Manual sort position used by every list that renders in an editor-chosen order. */
export const orderField = (): Field => ({
  name: 'order',
  type: 'number',
  label: 'Order',
  defaultValue: 100,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Lower numbers come first. Leave as it is to put new items at the end.',
  },
})

export const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/

/** A "#RRGGBB" brand colour. Not prose, so the content rules do not apply. */
export const hexColourField = (name: string, label: string, required = false): Field => ({
  name,
  type: 'text',
  label,
  required,
  custom: { ruleExempt: 'colour code' },
  validate: (value: string | null | undefined) =>
    !value || HEX_PATTERN.test(value) ? true : 'Use a six-digit colour such as #EA7622.',
  admin: { description: 'Six-digit colour code, for example #EA7622.' },
})

/** Staff-only free text that never appears in the public API. */
export const internalNotesField = (): Field => ({
  name: 'internalNotes',
  type: 'textarea',
  label: 'Internal notes (staff only)',
  access: {
    read: ({ req: { user } }) =>
      Boolean(user && user.roles?.some((r) => r === 'admin' || r === 'editor')),
    create: ({ req: { user } }) =>
      Boolean(user && user.roles?.some((r) => r === 'admin' || r === 'editor')),
    update: ({ req: { user } }) =>
      Boolean(user && user.roles?.some((r) => r === 'admin' || r === 'editor')),
  },
  admin: { description: 'Not shown on the website and not returned to the public.' },
})

export const PROVINCES = [
  { label: 'Khyber Pakhtunkhwa', value: 'kp' },
  { label: 'Punjab', value: 'pj' },
  { label: 'Balochistan', value: 'bl' },
  { label: 'Sindh', value: 'sd' },
  { label: 'Azad Jammu and Kashmir', value: 'ajk' },
  { label: 'Gilgit-Baltistan', value: 'gb' },
  { label: 'Islamabad Capital Territory', value: 'ict' },
]
