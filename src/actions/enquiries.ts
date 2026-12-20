'use server'

import { processHotel } from '@/lib/enquiry/hotel'
import { buildDeps } from '@/lib/enquiry/server'
import { processContact, type SubmitState } from '@/lib/enquiry/pipeline'

/** The Contact form. Posted natively without JavaScript, or by `useActionState` with it. */
export async function submitEnquiry(
  _previous: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  try {
    return await processContact(await buildDeps(), Object.fromEntries(formData))
  } catch (error) {
    console.error('submitEnquiry failed', error instanceof Error ? error.message : '')
    return { status: 'error' }
  }
}

/** The hotel enquiry form on the Florid page. */
export async function submitHotelEnquiry(
  _previous: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  try {
    return await processHotel(await buildDeps(), Object.fromEntries(formData))
  } catch (error) {
    console.error('submitHotelEnquiry failed', error instanceof Error ? error.message : '')
    return { status: 'error' }
  }
}
