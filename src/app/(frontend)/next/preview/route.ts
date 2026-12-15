import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'

import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { type NextRequest } from 'next/server'

import configPromise from '@payload-config'

import { checkPreviewRequest } from '@/lib/previewAccess'

export type PreviewSearchParams = {
  path: string
  previewSecret: string
}

export async function GET(req: NextRequest): Promise<Response> {
  const payload = await getPayload({ config: configPromise })

  const { searchParams } = new URL(req.url)

  let user
  try {
    const authResult = await payload.auth({
      req: req as unknown as PayloadRequest,
      headers: req.headers,
    })
    user = authResult.user
  } catch (error) {
    payload.logger.error({ err: error }, 'Error verifying token for live preview')
    return new Response('You are not allowed to preview this page', { status: 403 })
  }

  const decision = checkPreviewRequest({
    path: searchParams.get('path'),
    previewSecret: searchParams.get('previewSecret'),
    expectedSecret: process.env.PREVIEW_SECRET,
    user,
  })

  const draft = await draftMode()

  if (!decision.ok) {
    // A failed attempt must never leave draft mode switched on.
    draft.disable()
    return new Response(decision.message, { status: decision.status })
  }

  draft.enable()
  redirect(decision.path)
}
