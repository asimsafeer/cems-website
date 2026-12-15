import type { PayloadRequest } from 'payload'

export const BUSINESS_KINDS = ['energy', 'mep', 'om', 'hospitality', 'poultry'] as const
export type BusinessKind = (typeof BUSINESS_KINDS)[number]

const cache = new WeakMap<object, Map<string, Promise<BusinessKind[]>>>()

const idsOf = (value: unknown): (number | string)[] => {
  const items = Array.isArray(value) ? value : value === null || value === undefined ? [] : [value]
  return items
    .map((item) =>
      typeof item === 'object' && item !== null && 'id' in item
        ? (item as { id: unknown }).id
        : item,
    )
    .filter((id): id is number | string => typeof id === 'number' || typeof id === 'string')
}

/** The business kinds for a set of business ids. Memoised per request so ten text fields cost one query. */
export function kindsForBusinesses(
  ids: (number | string)[],
  req: unknown,
): Promise<BusinessKind[]> {
  if (ids.length === 0) return Promise.resolve([])
  const request = req as PayloadRequest | undefined
  if (!request?.payload) return Promise.resolve([])
  const key = ids.map(String).sort().join(',')
  let perRequest = cache.get(request)
  if (!perRequest) {
    perRequest = new Map()
    cache.set(request, perRequest)
  }
  let pending = perRequest.get(key)
  if (!pending) {
    pending = request.payload
      .find({
        collection: 'businesses',
        where: { id: { in: ids } },
        depth: 0,
        limit: ids.length,
        pagination: false,
        overrideAccess: true,
        select: { kind: true },
        req: request,
      })
      .then(({ docs }) => docs.map((doc) => doc.kind as BusinessKind))
    perRequest.set(key, pending)
  }
  return pending
}

/**
 * True when a project or case study belongs to Energy and not to O&M, so BRT text is refused.
 * Reads `businesses` (projects) or `business` (case studies) from the document data.
 */
export async function isEnergyOnly(data: Record<string, unknown>, req: unknown): Promise<boolean> {
  const ids = [...idsOf(data.businesses), ...idsOf(data.business)]
  const kinds = await kindsForBusinesses(ids, req)
  return kinds.includes('energy') && !kinds.includes('om')
}
