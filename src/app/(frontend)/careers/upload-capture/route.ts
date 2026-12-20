import { NextResponse } from 'next/server'

import { MAX_CV_BYTES, isCvKey } from '@/lib/careers/cv'
import { captureStore } from '@/lib/careers/storage'
import { getEnv } from '@/env'

export const dynamic = 'force-dynamic'

/**
 * Stands in for the private storage link in CI and local runs (CV_CAPTURE=1): the browser PUTs the
 * file here and it is kept in memory. Answers 404 everywhere else.
 */
function enabled() {
  return getEnv().CV_CAPTURE === '1' && process.env.VERCEL_ENV !== 'production'
}

export async function PUT(request: Request) {
  const key = new URL(request.url).searchParams.get('key') ?? ''
  if (!enabled() || !isCvKey(key)) return new NextResponse(null, { status: 404 })
  const bytes = new Uint8Array(await request.arrayBuffer())
  if (bytes.byteLength > MAX_CV_BYTES) return new NextResponse(null, { status: 413 })
  captureStore.set(key, bytes)
  return new NextResponse(null, { status: 200 })
}
