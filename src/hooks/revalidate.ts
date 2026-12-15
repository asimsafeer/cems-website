import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import {
  dependenciesFor,
  planRevalidation,
  type Doc,
  type Lookups,
  type RevalidationPlan,
  type Subject,
} from '@/lib/revalidationMap'

const slugsFor = async (
  collection: 'businesses' | 'projects',
  ids: (number | string)[],
  req: PayloadRequest,
): Promise<Record<string, string>> => {
  if (ids.length === 0) return {}
  const { docs } = await req.payload.find({
    collection,
    where: { id: { in: ids } },
    depth: 0,
    limit: ids.length,
    pagination: false,
    overrideAccess: true,
    select: { slug: true },
    req,
  })
  return Object.fromEntries(docs.map((d) => [String(d.id), String(d.slug ?? '')]))
}

/** Next throws when called outside a request (scripts, tests). That is not a failure of the save. */
const isOutsideRequest = (error: unknown): boolean =>
  /static generation store|outside a request|Invariant/i.test(
    String((error as Error)?.message ?? error),
  )

/**
 * Revalidates every public page and cache tag that renders `doc`, plus the old slug's page when it
 * changed, using the dependency map in src/lib/revalidationMap.ts.
 */
export async function revalidateFor(
  subject: Subject,
  doc: Doc,
  previousDoc: Doc,
  req?: PayloadRequest,
): Promise<RevalidationPlan> {
  const deps = dependenciesFor(subject, doc, previousDoc)
  const lookups: Lookups = {
    businessSlugs: req ? await slugsFor('businesses', deps.businessIds, req) : {},
    projectSlugs: req ? await slugsFor('projects', deps.projectIds, req) : {},
  }
  const plan = planRevalidation(subject, doc, previousDoc, lookups)
  try {
    for (const ref of plan.paths) revalidatePath(ref.path, ref.type)
    for (const tag of plan.tags) revalidateTag(tag, 'max')
  } catch (error) {
    if (!isOutsideRequest(error)) {
      req?.payload.logger.warn(
        { err: error },
        `Revalidation failed for ${subject.kind} ${subject.slug}`,
      )
    }
  }
  return plan
}

const isPublished = (doc: Doc): boolean => doc?._status === 'published'

type Options = { hasDrafts: boolean }

export const revalidateCollectionAfterChange =
  (slug: string, { hasDrafts }: Options): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req }) => {
    if (req.context?.disableRevalidate) return doc
    // Autosave fires every couple of seconds and only writes a draft: nothing public changed.
    if (req.query?.autosave === 'true') return doc
    // With drafts, only a publish, an edit of a published page, or an unpublish changes the site.
    if (hasDrafts && !isPublished(doc) && !isPublished(previousDoc)) return doc
    await revalidateFor({ kind: 'collection', slug }, doc, previousDoc, req)
    return doc
  }

export const revalidateCollectionAfterDelete =
  (slug: string): CollectionAfterDeleteHook =>
  async ({ doc, req }) => {
    if (req.context?.disableRevalidate) return doc
    await revalidateFor({ kind: 'collection', slug }, doc, doc, req)
    return doc
  }

export const revalidateGlobalAfterChange =
  (slug: string, { hasDrafts }: Options): GlobalAfterChangeHook =>
  async ({ doc, previousDoc, req }) => {
    if (req.context?.disableRevalidate) return doc
    if (req.query?.autosave === 'true') return doc
    if (hasDrafts && !isPublished(doc) && !isPublished(previousDoc)) return doc
    await revalidateFor({ kind: 'global', slug }, doc, previousDoc, req)
    return doc
  }
