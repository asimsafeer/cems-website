import type { EnquiryBusiness } from './options'

export type RoutingInput = {
  business: EnquiryBusiness
  /** `businesses[].contactEmail` for that business, when set. */
  businessEmail?: string | null
  /** `site-settings.email`: the shared inbox. */
  mainEmail: string
  /** `site-settings.florid.email`: the hotel inbox. */
  hotelEmail?: string | null
}

const clean = (value: string | null | undefined) => value?.trim() || ''

/**
 * Where an enquiry goes: the business's own inbox when it has one, else the shared inbox. Florid
 * falls back to the hotel inbox first. "Not sure" always goes to the shared inbox.
 */
export function resolveInbox(input: RoutingInput): string {
  if (input.business === 'unsure') return clean(input.mainEmail)
  const own = clean(input.businessEmail)
  if (own) return own
  if (input.business === 'hospitality') return clean(input.hotelEmail) || clean(input.mainEmail)
  return clean(input.mainEmail)
}
