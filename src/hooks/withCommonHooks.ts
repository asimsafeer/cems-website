import type { CollectionConfig, GlobalConfig } from 'payload'

import { collectionMediaGate, globalMediaGate, hasMediaFields } from './mediaRightsGate'

/**
 * Every Phase 2 collection and global goes through one of these wrappers, so shared behaviour
 * cannot be forgotten:
 * - the media rights gate on any config that uploads or relates to `media`;
 * - (PR 4) cache revalidation after change and delete.
 * A test fails if a registered config is missing the `commonHooks` mark.
 */
export const COMMON_HOOKS_MARK = 'commonHooks'

const marked = (custom: unknown) => ({
  ...(custom as object | undefined),
  [COMMON_HOOKS_MARK]: true,
})

export function withCollectionHooks<T extends CollectionConfig>(config: T): T {
  const beforeChange = [...(config.hooks?.beforeChange ?? [])]
  if (hasMediaFields(config.fields)) beforeChange.push(collectionMediaGate(config))
  return {
    ...config,
    custom: marked(config.custom),
    hooks: { ...config.hooks, beforeChange },
  }
}

export function withGlobalHooks<T extends GlobalConfig>(config: T): T {
  const beforeChange = [...(config.hooks?.beforeChange ?? [])]
  if (hasMediaFields(config.fields)) beforeChange.push(globalMediaGate(config))
  return {
    ...config,
    custom: marked(config.custom),
    hooks: { ...config.hooks, beforeChange },
  }
}

export const isWrapped = (config: { custom?: unknown }): boolean =>
  Boolean((config.custom as Record<string, unknown> | undefined)?.[COMMON_HOOKS_MARK])
