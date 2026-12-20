import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbLd } from '@/lib/seo/jsonld'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { PoultryPage } from '@/components/poultry/PoultryPage'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { getPoultryPage } from '@/lib/pages/poultry'
import { pageMetadata } from '@/lib/pages/metadata'
import { getSiteChrome } from '@/lib/site'

// Its own route (not the shared [slug] page), so the other business pages do not download this
// page's client code, and this page does not download theirs.

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getPoultryPage(isEnabled), getSiteChrome()])
  if (!data) return {}
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: data.name,
    fallbackDescription: data.hero.lead,
    path: '/businesses/poultry',
  })
}

export default async function PoultryRoute() {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getPoultryPage(isEnabled), getSiteChrome()])
  if (!data) notFound()
  const crumbs = [
    { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
    { label: chrome.nav.businessesLabel },
    { label: data.name },
  ]
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PoultryPage crumbs={crumbs} data={data} />
    </>
  )
}
