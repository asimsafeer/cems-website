import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone, isAdmin, isAdminOrEditor, staffFieldAccess } from '../access/roles'

const WEBP = { format: 'webp', options: { quality: 78 } } as const
const AVIF = { format: 'avif', options: { quality: 55 } } as const

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  access: {
    create: isAdminOrEditor,
    delete: isAdmin,
    read: anyone,
    update: isAdminOrEditor,
  },
  admin: {
    group: 'Pages',
    defaultColumns: ['filename', 'alt', 'rights', 'updatedAt'],
    description:
      'Every image needs alt text (what a screen reader says) and a rights status. Images marked "Needs clearing" cannot be used on anything that is published.',
    listSearchableFields: ['filename', 'alt', 'credit'],
    useAsTitle: 'filename',
  },
  defaultSort: '-updatedAt',
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alt text',
      admin: {
        description:
          'Describe what the image shows, for people who cannot see it. Example: "Rows of solar panels on the roof of a poultry shed". Not needed if the image is only decoration.',
      },
      validate: (value: string | null | undefined, { siblingData }: { siblingData?: unknown }) => {
        const decorative =
          (siblingData as { decorative?: boolean } | undefined)?.decorative === true
        if (decorative) return true
        return value?.trim() ? true : 'Alt text is required, unless the image is only decoration.'
      },
    },
    {
      name: 'decorative',
      type: 'checkbox',
      label: 'Decorative only (no alt text needed)',
      defaultValue: false,
      admin: { description: 'Tick for backgrounds and ornaments that add no information.' },
    },
    {
      name: 'credit',
      type: 'text',
      label: 'Credit shown on the site',
      admin: {
        description:
          'Photographer or source line, for example "Photo: CEMS" or "Wikimedia Commons".',
      },
    },
    {
      name: 'rights',
      type: 'select',
      label: 'Rights',
      required: true,
      defaultValue: 'needs-clearing',
      options: [
        { label: 'Own: taken or made by CEMS', value: 'own' },
        { label: 'Licensed: we hold a licence', value: 'licensed' },
        { label: 'Public domain', value: 'public-domain' },
        { label: 'Needs clearing: not yet confirmed', value: 'needs-clearing' },
      ],
      admin: {
        description:
          'Be honest: if you are not sure we may use the image, leave it on "Needs clearing". Those images are blocked from going live.',
      },
    },
    {
      name: 'sourceNote',
      type: 'textarea',
      label: 'Where it came from (private)',
      access: { read: staffFieldAccess, create: staffFieldAccess, update: staffFieldAccess },
      admin: {
        description:
          'Staff only. Link or note, for example "From the client\'s Facebook page, asked 12 Jan".',
      },
    },
    {
      name: 'clearingOwner',
      type: 'text',
      label: 'Who is clearing the rights (private)',
      access: { read: staffFieldAccess, create: staffFieldAccess, update: staffFieldAccess },
      admin: {
        description:
          'Staff only. Person or organisation responsible while the image is on "Needs clearing".',
        condition: (_data, sibling) => sibling?.rights === 'needs-clearing',
      },
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    // Sizes are WebP; the AVIF twins give browsers a smaller file where they support it. The
    // upload itself is already an optimised WebP or PNG of at most 1600 px (scripts/optimise-images.ts),
    // so sizes wider than the original are simply not generated. `og` stays JPEG for link previews.
    imageSizes: [
      { name: 'thumbnail', width: 300, formatOptions: WEBP },
      { name: 'square', width: 500, height: 500, formatOptions: WEBP },
      { name: 'small', width: 600, formatOptions: WEBP },
      { name: 'medium', width: 900, formatOptions: WEBP },
      { name: 'large', width: 1400, formatOptions: WEBP },
      { name: 'xlarge', width: 1920, formatOptions: WEBP },
      { name: 'smallAvif', width: 600, formatOptions: AVIF },
      { name: 'mediumAvif', width: 900, formatOptions: AVIF },
      { name: 'largeAvif', width: 1400, formatOptions: AVIF },
      { name: 'xlargeAvif', width: 1920, formatOptions: AVIF },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
        formatOptions: { format: 'jpeg', options: { quality: 82 } },
      },
    ],
  },
}
