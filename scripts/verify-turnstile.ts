/**
 * Runs the server-side Turnstile verification against Cloudflare for a token.
 *   pnpm tsx scripts/verify-turnstile.ts <token>
 * Uses TURNSTILE_SECRET_KEY. With Cloudflare's dummy keys the widget issues
 * the token "XXXX.DUMMY.TOKEN.XXXX".
 */
import 'dotenv/config'

import { verifyTurnstile } from '../src/lib/turnstile'

async function main() {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    console.error('TURNSTILE_SECRET_KEY is not set')
    process.exit(1)
  }
  const result = await verifyTurnstile({ token: process.argv[2], secret })
  console.log(JSON.stringify(result))
  process.exit(result.success ? 0 : 2)
}

void main()
