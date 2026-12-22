import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbLd } from '@/lib/seo/jsonld'
import { hotelLd } from '@/lib/seo/jsonld'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { HotelPage } from '@/components/hospitality/HotelPage'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { getHotelPage } from '@/lib/pages/hotel'
import { pageMetadata } from '@/lib/pages/metadata'
import { getSiteChrome } from '@/lib/site'

// Its own route (not the shared [slug] page), so the other business pages do not download this
// page's client code, and this page does not download theirs.

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getHotelPage(isEnabled), getSiteChrome()])
  if (!data) return {}
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: data.name,
    fallbackDescription: data.hero.lead,
    path: '/businesses/hospitality',
  })
}

export default async function HospitalityPage() {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getHotelPage(isEnabled), getSiteChrome()])
  if (!data) notFound()
  const crumbs = [
    { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
    { label: chrome.nav.businessesLabel },
    { label: data.name },
  ]
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          hotelLd({
            name: data.name,
            description: data.hero.lead,
            path: '/businesses/hospitality',
            phone: `+${chrome.florid.phoneHref.replace(/^\+/, '')}`,
            email: chrome.florid.email,
            addressLines: data.visit.contact.directions
              ? [data.visit.contact.directions.address]
              : [],
            locality: chrome.locationLine,
            imageUrl: data.hero.photos[0]?.url,
            amenities: data.facilities?.items.map((item) => item.name) ?? [],
            websiteUrl: chrome.florid.websiteUrl,
          }),
        ]}
      />
      <HotelPage crumbs={crumbs} data={data} />
    </>
  )
}
