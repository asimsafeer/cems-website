import { z } from 'zod'

/** The longest stay the hotel takes through the form. Longer stays are arranged by phone. */
export const MAX_NIGHTS = 60
export const MIN_GUESTS = 1
export const MAX_GUESTS = 50

const DAY_MS = 86_400_000
const isoDay = /^\d{4}-\d{2}-\d{2}$/

function dayNumber(value: string): number | null {
  if (!isoDay.test(value)) return null
  const time = Date.parse(`${value}T00:00:00Z`)
  return Number.isNaN(time) ? null : Math.floor(time / DAY_MS)
}

/** Today as `YYYY-MM-DD` in the visitor's local time (what a date input compares against). */
export function localIsoDay(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export type StayProblem =
  'check-in-missing' | 'check-out-missing' | 'check-in-past' | 'check-out-before' | 'too-long'

/** Checks the dates of a stay. Returns the first problem per field, or an empty object. */
export function validateStay(
  checkIn: string,
  checkOut: string,
  today: string,
): { checkIn?: StayProblem; checkOut?: StayProblem } {
  const problems: { checkIn?: StayProblem; checkOut?: StayProblem } = {}
  const a = dayNumber(checkIn)
  const b = dayNumber(checkOut)
  const t = dayNumber(today)
  if (a === null) problems.checkIn = 'check-in-missing'
  else if (t !== null && a < t) problems.checkIn = 'check-in-past'
  if (b === null) problems.checkOut = 'check-out-missing'
  else if (a !== null && b <= a) problems.checkOut = 'check-out-before'
  else if (a !== null && b - a > MAX_NIGHTS) problems.checkOut = 'too-long'
  return problems
}

/** Shape both the browser form and the Phase 8 server action check. */
export const hotelEnquirySchema = z.object({
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.coerce.number().int().min(MIN_GUESTS).max(MAX_GUESTS),
  roomType: z.string().max(80).default(''),
  packageKey: z.string().max(80).default(''),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().max(254).email(),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[0-9 +()\-.]*$/)
    .default(''),
  message: z.string().trim().max(5000).default(''),
  consent: z.literal(true),
  /** Honeypot: people never see it, so it must stay empty. */
  website: z.string().max(0).default(''),
})

export type HotelEnquiryInput = z.input<typeof hotelEnquirySchema>

export type HotelEnquiryResult =
  | { ok: true; reference: string }
  | { ok: false; code: 'invalid' | 'not-available' | 'rate-limited' | 'failed' }

/**
 * Sends a hotel enquiry. The pipeline (Turnstile, rate limit, storage, email) is built in Phase 8;
 * until then this reports honestly that online enquiries are not available, so the form can show
 * the hotel's own contact details. There is deliberately no success branch here.
 */
export async function submitHotelEnquiry(input: HotelEnquiryInput): Promise<HotelEnquiryResult> {
  const parsed = hotelEnquirySchema.safeParse(input)
  if (!parsed.success) return { ok: false, code: 'invalid' }
  return { ok: false, code: 'not-available' }
}
