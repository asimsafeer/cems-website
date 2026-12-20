import { serialiseLd } from '@/lib/seo/jsonld'

/** Structured data for search engines. A data block, not a script that runs, so the CSP does not apply to it. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script dangerouslySetInnerHTML={{ __html: serialiseLd(data) }} type="application/ld+json" />
  )
}
