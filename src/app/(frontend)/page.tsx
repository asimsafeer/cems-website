import type { Metadata } from 'next'

import Image from 'next/image'
import { notFound } from 'next/navigation'

// Temporary Phase 0 page: verifies fonts, images and the preview pipeline. Replaced in Phase 4.
// Only served when ENABLE_HELLO_PAGE=true (local and preview deployments); 404 otherwise.
export const dynamic = 'force-dynamic'

const isEnabled = () => process.env.ENABLE_HELLO_PAGE === 'true'

export const generateMetadata = (): Metadata => ({
  title: 'CEMS',
  robots: { follow: false, index: false },
})

export default function HelloPage() {
  if (!isEnabled()) notFound()

  const build = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-[#1e1e1e] px-6 text-center text-white">
      <Image
        alt="CEMS"
        height={136}
        priority
        src="/brand/cems-logo-white.png"
        width={440}
        className="h-auto w-[min(320px,80vw)]"
      />
      <span aria-hidden className="block h-1 w-16 rounded-full bg-[#ea7622]" />
      <p className="text-sm font-semibold tracking-widest text-[#ea7622] uppercase">
        Preview build{build ? ` ${build}` : ''}
      </p>
    </main>
  )
}
