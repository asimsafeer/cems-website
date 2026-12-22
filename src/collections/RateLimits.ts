import type { CollectionConfig } from 'payload'

import { never } from '@/access/roles'

/**
 * Counters for the form rate limits (src/lib/rate-limit.ts). Written with raw SQL by the server
 * action; nobody can read or write them through the API or the admin.
 */
export const RateLimits: CollectionConfig = {
  slug: 'rate-limits',
  access: { read: never, create: never, update: never, delete: never },
  admin: { group: 'Enquiries', hidden: true },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, index: true },
    { name: 'count', type: 'number', required: true, defaultValue: 0 },
    { name: 'expiresAt', type: 'date', required: true, index: true },
  ],
}
