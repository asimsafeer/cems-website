import { NextResponse } from 'next/server'

import { getEnv } from '@/env'
import { getPayload } from 'payload'

import config from '@payload-config'

import { CV_MIME, MAX_CV_BYTES, newCvKey, signCvKey } from '@/lib/careers/cv'
import { TOKEN_FORM_CAREERS } from '@/lib/careers/pipeline'
import { getCvStorage } from '@/lib/careers/storage'
import { checkFormToken, clientIp, hashWithSalt } from '@/lib/enquiry/guards'
import { LIMITS, hit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

/**
 * Step one of a CV upload with scripts: the browser asks for a signed, ten-minute link and sends
 * the file straight to private storage (it never passes through the site, so the 5 MB limit is
 * not squeezed by the platform's request size). The size and type are checked again, and the
 * first bytes read, when the application is sent.
 */
export async function POST(request: Request) {
  const env = getEnv()
  let body: { size?: unknown; type?: unknown; formToken?: unknown }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return NextResponse.json({ error: 'bad-request' }, { status: 400 })
  }
  const size = Number(body.size)
  if (!Number.isInteger(size) || size <= 0 || size > MAX_CV_BYTES || body.type !== CV_MIME)
    return NextResponse.json({ error: 'file' }, { status: 400 })
  // Only a form the server rendered (and a person had time to read) may ask for an upload link.
  const token = checkFormToken(
    env.PAYLOAD_SECRET,
    TOKEN_FORM_CAREERS,
    typeof body.formToken === 'string' ? body.formToken : '',
  )
  // A person may pick a file the moment the page opens, so "too fast" is fine here (the send itself is held to it).
  if (token !== 'ok' && token !== 'too-fast')
    return NextResponse.json({ error: 'token' }, { status: 403 })

  const payload = await getPayload({ config })
  const ip = hashWithSalt(env.IP_HASH_SALT, clientIp(request.headers))
  const limit = await hit(payload, LIMITS.upload, ip)
  if (!limit.allowed)
    return NextResponse.json(
      { error: 'rate-limited', retryAfterSeconds: limit.retryAfterSeconds },
      { status: 429 },
    )

  const key = newCvKey()
  return NextResponse.json({
    key,
    url: await getCvStorage().presignUpload(key),
    token: signCvKey(env.PAYLOAD_SECRET, key),
  })
}
