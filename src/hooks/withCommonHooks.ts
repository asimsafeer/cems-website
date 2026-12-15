import type { CollectionConfig, GlobalConfig } from 'payload'

import { collectionMediaGate, globalMediaGate, hasMediaFields } from './mediaRightsGate'
import { collectionPreviewUrl, globalPreviewUrl } from '@/utilities/previewPaths'

import {
  revalidateCollectionAfterChange,
  revalidateCollectionAfterDelete,
  revalidateGlobalAfterChange,
} from './revalidate'
import { stampRuleOverrideCollection, stampRuleOverrideGlobal } from './ruleOverride'
import { hasSlugField, withFriendlySlugConflict } from './uniqueSlug'

/**
 * Every Phase 2 collection and global goes through one of these wrappers, so shared behaviour
 * cannot be forgotten:
 * - the media rights gate on any config that uploads or relates to `media`;
 * - cache revalidation after change and delete (src/lib/revalidationMap.ts);
 * - preview and live preview URLs for the documents that have a public page.
 * A test fails if a registered config is missing the `commonHooks` mark.
 */
export const COMMON_HOOKS_MARK = 'commonHooks'

const hasOverride = (fields: { name?: string }[]): boolean =>
  fields.some((field) => 'name' in field && field.name === 'ruleOverride')

const hasDraftsConfig = (versions: unknown): boolean =>
  typeof versions === 'object' &&
  versions !== null &&
  Boolean((versions as { drafts?: unknown }).drafts)

const marked = (custom: unknown) => ({
  ...(custom as object | undefined),
  [COMMON_HOOKS_MARK]: true,
})

export function withCollectionHooks<T extends CollectionConfig>(config: T): T {
  if (isWrapped(config)) return config
  const beforeChange = [...(config.hooks?.beforeChange ?? [])]
  if (hasMediaFields(config.fields)) beforeChange.push(collectionMediaGate(config))
  if (hasOverride(config.fields as { name?: string }[]))
    beforeChange.unshift(stampRuleOverrideCollection)
  const hasDrafts = hasDraftsConfig(config.versions)
  const previewable = collectionPreviewUrl(config.slug, { slug: 'x' }) !== null
  return {
    ...config,
    fields: hasSlugField(config.fields) ? withFriendlySlugConflict(config.fields) : config.fields,
    custom: marked(config.custom),
    admin: {
      ...config.admin,
      ...(previewable
        ? {
            livePreview: {
              ...config.admin?.livePreview,
              url: ({ data }: { data: { slug?: string | null } }) =>
                collectionPreviewUrl(config.slug, data) ?? '',
            },
            preview: (data: { slug?: string | null }) =>
              collectionPreviewUrl(config.slug, data) ?? '',
          }
        : {}),
    },
    hooks: {
      ...config.hooks,
      beforeChange,
      afterChange: [
        ...(config.hooks?.afterChange ?? []),
        revalidateCollectionAfterChange(config.slug, { hasDrafts }),
      ],
      afterDelete: [
        ...(config.hooks?.afterDelete ?? []),
        revalidateCollectionAfterDelete(config.slug),
      ],
    },
  } as T
}

export function withGlobalHooks<T extends GlobalConfig>(config: T): T {
  if (isWrapped(config)) return config
  const beforeChange = [...(config.hooks?.beforeChange ?? [])]
  if (hasMediaFields(config.fields)) beforeChange.push(globalMediaGate(config))
  if (hasOverride(config.fields as { name?: string }[]))
    beforeChange.unshift(stampRuleOverrideGlobal)
  const hasDrafts = hasDraftsConfig(config.versions)
  const previewable = globalPreviewUrl(config.slug) !== null
  return {
    ...config,
    custom: marked(config.custom),
    admin: {
      ...config.admin,
      ...(previewable
        ? {
            livePreview: {
              ...config.admin?.livePreview,
              url: () => globalPreviewUrl(config.slug) ?? '',
            },
            preview: () => globalPreviewUrl(config.slug) ?? '',
          }
        : {}),
    },
    hooks: {
      ...config.hooks,
      beforeChange,
      afterChange: [
        ...(config.hooks?.afterChange ?? []),
        revalidateGlobalAfterChange(config.slug, { hasDrafts }),
      ],
    },
  } as T
}

export function isWrapped(config: { custom?: unknown }): boolean {
  return Boolean((config.custom as Record<string, unknown> | undefined)?.[COMMON_HOOKS_MARK])
}
