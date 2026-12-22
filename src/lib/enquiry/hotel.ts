import type { Payload } from 'payload'

import { hotelEnquirySchema, validateStay } from '@/lib/hotelEnquiry'

import { makeReference, messageFingerprint } from './guards'
import {
  findRecentDuplicate,
  gate,
  saveAndDeliver,
  type PipelineDeps,
  type RawForm,
  type SubmitState,
} from './pipeline'

const text = (value: FormDataEntryValue | null | undefined): string =>
  typeof value === 'string' ? value : ''

/** Today in the most generous time zone, so a visitor's local "today" is never rejected as past. */
export const generousToday = (now: number): string =>
  new Date(now - 86_400_000).toISOString().slice(0, 10)

async function nameExists(
  payload: Payload,
  collection: 'rooms' | 'packages',
  name: string,
): Promise<boolean> {
  if (!name) return true
  const found = await payload.find({
    collection,
    where: { name: { equals: name } },
    limit: 1,
    depth: 0,
    pagination: false,
    overrideAccess: false,
  })
  return found.docs.length > 0
}

/** Hotel form: same gate and storage as the Contact form, plus the stay rules. */
export async function processHotel(deps: PipelineDeps, raw: RawForm): Promise<SubmitState> {
  const now = deps.now?.() ?? Date.now()

  if (text(raw.website).trim() !== '') {
    console.warn('hotel enquiry rejected: honeypot filled')
    return { status: 'success', reference: makeReference() }
  }

  const parsed = hotelEnquirySchema.safeParse({
    checkIn: text(raw.checkIn),
    checkOut: text(raw.checkOut),
    guests: text(raw.guests),
    roomType: text(raw.roomType),
    packageKey: text(raw.package),
    name: text(raw.name),
    email: text(raw.email),
    phone: text(raw.phone),
    message: text(raw.message),
    consent: text(raw.consent) === 'on' || text(raw.consent) === 'true',
    website: '',
  })
  const stay = validateStay(text(raw.checkIn), text(raw.checkOut), generousToday(now))
  if (!parsed.success || stay.checkIn || stay.checkOut) {
    const fields = new Set<string>(
      parsed.success ? [] : parsed.error.issues.map((i) => String(i.path[0])),
    )
    if (stay.checkIn) fields.add('checkIn')
    if (stay.checkOut) fields.add('checkOut')
    return { status: 'invalid', fields: [...fields] }
  }
  const input = parsed.data

  const [roomOk, packageOk] = await Promise.all([
    nameExists(deps.payload, 'rooms', input.roomType),
    nameExists(deps.payload, 'packages', input.packageKey),
  ])
  if (!roomOk || !packageOk) {
    return {
      status: 'invalid',
      fields: [...(roomOk ? [] : ['roomType']), ...(packageOk ? [] : ['package'])],
    }
  }

  const message = input.message || 'No message left.'
  const duplicate = await findRecentDuplicate(
    deps.payload,
    messageFingerprint(input.email, `${input.checkIn}|${input.checkOut}|${message}`),
    now,
  )
  if (duplicate) return { status: 'success', reference: duplicate }

  const blocked = await gate(deps, raw, 'hotel', input.email)
  if (blocked) return blocked

  try {
    return await saveAndDeliver(
      deps,
      {
        name: input.name,
        email: input.email,
        phone: input.phone || undefined,
        business: 'hospitality',
        type: 'hotel',
        message,
        hotel: {
          // Noon UTC, so no time zone can move the stored day.
          checkIn: `${input.checkIn}T12:00:00.000Z`,
          checkOut: `${input.checkOut}T12:00:00.000Z`,
          guests: input.guests,
          roomType: input.roomType || undefined,
          package: input.packageKey || undefined,
        },
        page: '/businesses/hospitality',
      },
      `${input.checkIn}|${input.checkOut}|${message}`,
    )
  } catch (error) {
    console.error('Could not save a hotel enquiry', error instanceof Error ? error.message : '')
    return { status: 'error' }
  }
}
