import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'

export const metadata: Metadata = { robots: { index: false, follow: false } }

/**
 * Test only: throws on the server so the error page can be checked (it must show a plain message,
 * with no stack trace or secret). Off on the production deployment and unless the lab flag is set.
 */
export default async function ErrorTestPage() {
  if (process.env.VERCEL_ENV === 'production' || process.env.ENABLE_COMPONENT_LAB !== '1')
    notFound()
  await connection()
  throw new Error('test-only failure: secret-value-12345 at /srv/app/secret.ts:42')
}
