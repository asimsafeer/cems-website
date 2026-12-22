'use server'

import { processApplication } from '@/lib/careers/pipeline'
import { buildApplicationDeps } from '@/lib/enquiry/server'
import type { SubmitState } from '@/lib/enquiry/pipeline'

/** The Careers form. Posted natively without JavaScript (the CV file in the form), or by `useActionState` with it. */
export async function submitApplication(
  _previous: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  try {
    return await processApplication(await buildApplicationDeps(), Object.fromEntries(formData))
  } catch (error) {
    console.error('submitApplication failed', error instanceof Error ? error.message : '')
    return { status: 'error' }
  }
}
