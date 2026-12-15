/**
 * Server-side Cloudflare Turnstile verification. Call from server actions / route handlers only.
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */

export const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export type TurnstileResult = {
  success: boolean
  /** Cloudflare error codes, or a local reason such as "missing-input-response". */
  errorCodes: string[]
  hostname?: string
}

type VerifyArgs = {
  token: string | null | undefined
  secret: string
  remoteIp?: string
  fetchImpl?: typeof fetch
}

export async function verifyTurnstile({
  token,
  secret,
  remoteIp,
  fetchImpl = fetch,
}: VerifyArgs): Promise<TurnstileResult> {
  if (!token || token.length > 2048) {
    return { success: false, errorCodes: ['missing-input-response'] }
  }

  const body = new URLSearchParams({ secret, response: token })
  if (remoteIp) body.set('remoteip', remoteIp)

  try {
    const response = await fetchImpl(TURNSTILE_VERIFY_URL, {
      body,
      method: 'POST',
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      return { success: false, errorCodes: [`http-${response.status}`] }
    }
    const data = (await response.json()) as {
      success?: boolean
      'error-codes'?: string[]
      hostname?: string
    }
    return {
      success: data.success === true,
      errorCodes: data['error-codes'] ?? [],
      hostname: data.hostname,
    }
  } catch {
    // Fail closed: if verification cannot run, the submission is rejected.
    return { success: false, errorCodes: ['verification-unavailable'] }
  }
}
