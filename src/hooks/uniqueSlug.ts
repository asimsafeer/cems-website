import { ValidationError, type Field, type FieldHook } from 'payload'

/** True when the field list has a field called `slug` (it may sit inside a row, as `slugField` does). */
export function hasSlugField(fields: Field[]): boolean {
  return fields.some((field) => {
    if ('name' in field && field.name === 'slug') return true
    if (field.type === 'tabs') return field.tabs.some((tab) => hasSlugField(tab.fields))
    if (!('name' in field && field.name) && 'fields' in field && Array.isArray(field.fields)) {
      return hasSlugField(field.fields)
    }
    return false
  })
}

/**
 * The database refuses two documents with the same web address, but only with "Value must be unique".
 * This checks first and says what happened and what to do. Two projects with the same title (a
 * common case) hit this. It runs as a hook on the slug field itself, after the slug is generated.
 */
const friendlySlugHook: FieldHook = async ({ value, originalDoc, req, collection }) => {
  const slug = typeof value === 'string' ? value : null
  if (!slug || !collection) return value
  const { totalDocs } = await req.payload.count({
    collection: collection.slug,
    where: {
      and: [
        { slug: { equals: slug } },
        ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
      ],
    },
    overrideAccess: true,
    req,
  })
  if (totalDocs > 0) {
    throw new ValidationError(
      {
        collection: collection.slug,
        errors: [
          {
            path: 'slug',
            message: `Another one already uses the web address "${slug}". Change the title, or unlock the slug and edit it.`,
          },
        ],
        req,
      },
      req.t,
    )
  }
  return value
}

/** Returns the fields with the conflict check added to every field called `slug`. */
export function withFriendlySlugConflict(fields: Field[]): Field[] {
  return fields.map((field): Field => {
    if (field.type === 'tabs') {
      return {
        ...field,
        tabs: field.tabs.map((tab) => ({ ...tab, fields: withFriendlySlugConflict(tab.fields) })),
      }
    }
    if ('name' in field && field.name === 'slug' && field.type === 'text') {
      return {
        ...field,
        hooks: {
          ...field.hooks,
          beforeChange: [...(field.hooks?.beforeChange ?? []), friendlySlugHook],
        },
      }
    }
    if (!('name' in field && field.name) && 'fields' in field && Array.isArray(field.fields)) {
      return { ...field, fields: withFriendlySlugConflict(field.fields) } as Field
    }
    return field
  })
}
