import type { Payload } from 'payload'

import type { Mail } from './templates'

/**
 * Sends one email through Payload's adapter (Resend). `EMAIL_CAPTURE` is for CI and local runs:
 * "1" pretends to send, "fail" simulates Resend being down. It is refused on a production deploy.
 */
export type CaptureMode = 'off' | 'ok' | 'fail'

export function captureMode(env: { EMAIL_CAPTURE?: string; VERCEL_ENV?: string }): CaptureMode {
  const value = env.EMAIL_CAPTURE
  if (!value || value === '0') return 'off'
  if (env.VERCEL_ENV === 'production') {
    throw new Error('EMAIL_CAPTURE must not be set on a production deployment.')
  }
  return value === 'fail' ? 'fail' : 'ok'
}

export type OutgoingMail = Mail & { to: string; replyTo?: string }

export class MailError extends Error {}

export async function sendMail(payload: Payload, mail: OutgoingMail): Promise<void> {
  const mode = captureMode(process.env)
  if (mode === 'ok') {
    // Capture mode only: an address on the reserved fail.invalid domain simulates an outage.
    if ([mail.to, mail.replyTo].some((a) => a?.toLowerCase().endsWith('@fail.invalid')))
      throw new MailError('Simulated delivery failure (@fail.invalid)')
    return
  }
  if (mode === 'fail') throw new MailError('Simulated delivery failure (EMAIL_CAPTURE=fail)')
  try {
    await payload.sendEmail({
      to: mail.to,
      replyTo: mail.replyTo,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    })
  } catch (error) {
    // Keep the reason, never the message body or the address.
    const reason = error instanceof Error ? error.message : 'unknown error'
    throw new MailError(reason.slice(0, 300))
  }
}
