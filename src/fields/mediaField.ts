import type { UploadField } from 'payload'

type MediaFieldOptions = {
  name: string
  label?: string
  required?: boolean
  description?: string
}

/** Upload to the `media` collection. Needs-clearing images cannot go live (see mediaRightsGate). */
export const mediaField = ({
  name,
  label,
  required = false,
  description,
}: MediaFieldOptions): UploadField => ({
  name,
  type: 'upload',
  relationTo: 'media',
  label,
  required,
  admin: { description },
})
