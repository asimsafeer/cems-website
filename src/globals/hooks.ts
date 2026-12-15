import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'

/** Returns an afterChange hook that busts the cached read of one global. */
export const revalidateGlobal =
  (slug: string): GlobalAfterChangeHook =>
  ({ doc, req: { payload, context } }) => {
    if (!context.disableRevalidate) {
      payload.logger.info(`Revalidating global ${slug}`)
      revalidateTag(`global_${slug}`, 'max')
    }
    return doc
  }
