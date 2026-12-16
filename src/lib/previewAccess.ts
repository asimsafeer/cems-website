import { createHash, timingSafeEqual } from 'node:crypto'

import { getSafeRedirect } from 'payload/shared'

import { isStaffUser } from '@/access/roles'

type UserLike = { roles?: readonly string[] | null } | null | undefined

export type PreviewDecision =
  { ok: true; path: string } | { ok: false; status: 400 | 403 | 404; message: string }

/** Compares two secrets without leaking their length or content through timing. */
export function secretsMatch(
  provided: string | null | undefined,
  expected: string | null | undefined,
): boolean {
  if (!provided || !expected) return false
  const a = createHash('sha256').update(provided).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}

/**
 * Decides whether a preview request may turn on draft mode. Pure, so every rule is unit tested:
 * the secret must match, the person must be signed in with a staff role, and the target must be a
 * relative path on this site (never an absolute URL, protocol-relative URL or backslash trick).
 */
export function checkPreviewRequest({
  path,
  previewSecret,
  expectedSecret,
  user,
}: {
  path: string | null
  previewSecret: string | null
  expectedSecret: string | null | undefined
  user: UserLike
}): PreviewDecision {
  if (!secretsMatch(previewSecret, expectedSecret)) {
    return { ok: false, status: 403, message: 'You are not allowed to preview this page' }
  }
  if (!path) return { ok: false, status: 404, message: 'Insufficient search params' }
  if (!user || !isStaffUser(user)) {
    return { ok: false, status: 403, message: 'You are not allowed to preview this page' }
  }
  // Must start with a single slash and contain no backslash or control characters.
  if (!path.startsWith('/') || path.startsWith('//') || /[\\\u0000-\u001f]/.test(path)) {
    return {
      ok: false,
      status: 400,
      message: 'This endpoint can only be used for relative previews',
    }
  }
  const safe = getSafeRedirect({ fallbackTo: '', redirectTo: path })
  if (!safe) {
    return {
      ok: false,
      status: 400,
      message: 'This endpoint can only be used for relative previews',
    }
  }
  return { ok: true, path: safe }
}
