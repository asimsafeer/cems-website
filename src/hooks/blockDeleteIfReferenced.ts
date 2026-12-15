import { APIError, type CollectionBeforeDeleteHook, type CollectionSlug } from 'payload'

export type ReferenceRule = {
  /** Collection that holds the reference, for example `locations`. */
  by: CollectionSlug
  /** Relationship field on that collection, for example `districts`. */
  field: string
  /** Singular and plural noun for the message, for example ['location', 'locations']. */
  noun: [string, string]
}

/**
 * Blocks deleting a document that other documents still point at, with a message that says what to
 * fix first. Without this, a deleted district or project would silently disappear from the lists
 * that used it.
 */
export const blockDeleteIfReferenced =
  (rules: ReferenceRule[]): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    for (const rule of rules) {
      const { totalDocs } = await req.payload.count({
        collection: rule.by,
        where: { [rule.field]: { equals: id } },
        overrideAccess: true,
        req,
      })
      if (totalDocs > 0) {
        const noun = totalDocs === 1 ? rule.noun[0] : rule.noun[1]
        throw new APIError(
          `Cannot delete: ${totalDocs} ${noun} still use this. Remove it from them first, then delete.`,
          409,
          undefined,
          true,
        )
      }
    }
  }
