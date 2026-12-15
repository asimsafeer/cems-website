/**
 * Sends one test message through the configured Resend adapter.
 *   pnpm tsx scripts/send-test-email.ts you@example.com
 * The From address (EMAIL_FROM) must belong to a domain verified in Resend.
 */
import 'dotenv/config'

import config from '@payload-config'
import { getPayload } from 'payload'

async function main() {
  const to = process.argv[2]
  if (!to || !to.includes('@')) {
    console.error('Usage: pnpm tsx scripts/send-test-email.ts <recipient@example.com>')
    process.exit(1)
  }

  const payload = await getPayload({ config })
  const result = await payload.sendEmail({
    to,
    subject: `CEMS website email test ${new Date().toISOString()}`,
    html: '<p>This message was sent by <code>scripts/send-test-email.ts</code> through Resend.</p>',
    text: 'This message was sent by scripts/send-test-email.ts through Resend.',
  })
  console.log('Sent via Resend:', JSON.stringify(result))
  process.exit(0)
}

main().catch((error) => {
  console.error('Email test failed:', error)
  process.exit(1)
})
