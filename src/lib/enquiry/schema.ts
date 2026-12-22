import { z } from 'zod'

import {
  BUSINESS_VALUES,
  DEFAULT_BUSINESS,
  DEFAULT_TYPE,
  TYPE_VALUES,
  isBusiness,
  isType,
  type EnquiryBusiness,
  type EnquiryType,
} from './options'

/**
 * The Contact form's rules. The browser and the server action run this same schema, so the
 * messages a visitor sees match what the server enforces.
 */

/** Carriage returns and line feeds in a single-line field are how mail headers get injected. */
const NO_LINE_BREAKS = /^[^\r\n\u2028\u2029]*$/
const PHONE = /^[0-9 +()\-.]+$/

const oneLine = (min: number, max: number) =>
  z.string().trim().min(min).max(max).regex(NO_LINE_BREAKS, { message: 'line-break' })

export const MESSAGE_MIN = 5
export const MESSAGE_MAX = 5000

export const contactSchema = z.object({
  name: oneLine(2, 100),
  organisation: oneLine(0, 150).default(''),
  email: z
    .string()
    .trim()
    .max(254)
    .regex(NO_LINE_BREAKS, { message: 'line-break' })
    .pipe(z.email()),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(NO_LINE_BREAKS, { message: 'line-break' })
    .refine((value) => value === '' || PHONE.test(value), { message: 'phone' })
    .default(''),
  business: z.enum(BUSINESS_VALUES),
  type: z.enum(TYPE_VALUES),
  message: z.string().trim().min(MESSAGE_MIN).max(MESSAGE_MAX),
  consent: z.literal(true),
  /** Honeypot: people never see it, so it must stay empty. */
  website: z.string().max(0).default(''),
})

export type ContactInput = z.input<typeof contactSchema>
export type ContactData = z.output<typeof contactSchema>
export type ContactField = keyof ContactData

/** Field order on the page: the first one with an error receives focus. */
export const CONTACT_FIELD_ORDER: ContactField[] = [
  'name',
  'organisation',
  'email',
  'phone',
  'business',
  'type',
  'message',
  'consent',
]

export type FieldErrors = Partial<Record<ContactField, string>>

/** First problem per field, as the key of the message to show. */
export function fieldProblems(error: z.ZodError): Partial<Record<string, string>> {
  const out: Partial<Record<string, string>> = {}
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? '')
    if (field && !out[field]) out[field] = issue.message
  }
  return out
}

/**
 * Values a link such as `/contact?business=energy&type=project&message=...` may preset. Anything
 * not on the allow lists is dropped; the message is cut to length and kept as plain text (React
 * renders it as text, never as markup, and the email templates escape it again).
 */
export type Prefill = {
  business: EnquiryBusiness
  type: EnquiryType
  message: string
  /** From the Energy solar estimator: built from numbers only, or empty. */
  estimate: string
}

const NUMBER = /^\d{1,7}(\.\d{1,2})?$/

/** `estimate-kw`, `estimate-kwh` and `estimate-cover` from the estimator; all three or nothing. */
function estimateText(get: (key: string) => string): string {
  const kw = get('estimate-kw')
  const kwh = get('estimate-kwh')
  const cover = get('estimate-cover')
  if (![kw, kwh, cover].every((v) => NUMBER.test(v))) return ''
  return `Solar estimate: about ${kw} kW of panels for ${kwh} kWh a month, covering about ${cover}% of use.`
}

export function sanitisePrefill(
  query: Record<string, string | string[] | null | undefined>,
): Prefill {
  const first = (value: string | string[] | null | undefined) =>
    (Array.isArray(value) ? value[0] : value) ?? ''
  const business = first(query.business)
  const type = first(query.type)
  const message = first(query.message).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
  const resolvedBusiness = isBusiness(business) ? business : DEFAULT_BUSINESS
  // Florid enquiries are hotel bookings unless a valid type says otherwise.
  const resolvedType = isType(type)
    ? type
    : resolvedBusiness === 'hospitality'
      ? 'hotel'
      : DEFAULT_TYPE
  return {
    business: resolvedBusiness,
    type: resolvedType,
    message: message.trim().slice(0, MESSAGE_MAX),
    estimate: estimateText((key) => first(query[key])),
  }
}
