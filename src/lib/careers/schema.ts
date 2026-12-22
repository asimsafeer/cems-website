import { z } from 'zod'

/**
 * The Careers form's rules. The browser and the server action run this same schema, so the
 * messages an applicant sees match what the server enforces. The CV is checked separately.
 */
const NO_LINE_BREAKS = /^[^\r\n\u2028\u2029]*$/
const PHONE = /^[0-9 +()\-.]+$/

export const COVER_MAX = 5000
export const GENERAL = 'general'

export const applicationSchema = z.object({
  name: z.string().trim().min(2).max(100).regex(NO_LINE_BREAKS, { message: 'line-break' }),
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
  /** A job's id, or `general` for an application that is not for a listed job. */
  job: z
    .string()
    .trim()
    .regex(/^(general|\d{1,12})$/),
  message: z.string().trim().max(COVER_MAX).default(''),
  consent: z.literal(true),
  /** Honeypot: people never see it, so it must stay empty. */
  website: z.string().max(0).default(''),
})

export type ApplicationInput = z.input<typeof applicationSchema>
export type ApplicationData = z.output<typeof applicationSchema>

/** Field order on the page: the first one with an error receives focus. */
export const APPLICATION_FIELD_ORDER = ['name', 'email', 'phone', 'job', 'message', 'cv', 'consent']

export const APPLICATION_CONSENT_TEXT =
  'I agree that CEMS may store my details and CV and use them to consider my application.'
