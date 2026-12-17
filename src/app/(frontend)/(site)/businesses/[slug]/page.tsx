import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { BusinessState } from '@/components/business/BusinessState'
import { Estimator } from '@/components/business/Estimator'
import { Flagship } from '@/components/business/Flagship'
import { Gantt } from '@/components/business/Gantt'
import { BusinessHero } from '@/components/business/Hero'
import { LABELS } from '@/components/business/labels'
import { MediaBlock } from '@/components/business/MediaBlock'
import { Overview } from '@/components/business/Overview'
import { Road } from '@/components/business/Road'
import { RouteMap } from '@/components/business/RouteMap'
import { Impact, Journey, Others, Team } from '@/components/business/Sections'
import { HotelPage } from '@/components/hospitality/HotelPage'
import { PoultryPage } from '@/components/poultry/PoultryPage'
import { Services } from '@/components/business/Services'
import { Stepper } from '@/components/business/Stepper'
import { Story } from '@/components/business/Story'
import { WhereWeWork } from '@/components/business/WhereWeWork'
import { KIND_ICON_SET } from '@/icons/registry'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { CtaBand } from '@/components/ui/primitives'
import { SubNav } from '@/components/ui/SubNav'
import { BUSINESS_PAGE_KINDS, getBusinessPage } from '@/lib/pages/business'
import { getHotelPage } from '@/lib/pages/hotel'
import { getPoultryPage } from '@/lib/pages/poultry'
import { pageMetadata } from '@/lib/pages/metadata'
import { getSiteChrome } from '@/lib/site'

// Three businesses share one template; Hospitality and Poultry have their own. Any other address is a 404.
export const dynamicParams = false

const VENUES = ['hospitality', 'poultry'] as const

export function generateStaticParams() {
  return [...BUSINESS_PAGE_KINDS, ...VENUES].map((slug) => ({ slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  if (slug === 'hospitality' || slug === 'poultry') {
    const [venue, venueChrome] = await Promise.all([
      slug === 'hospitality' ? getHotelPage(isEnabled) : getPoultryPage(isEnabled),
      getSiteChrome(),
    ])
    if (!venue) return {}
    return pageMetadata({
      seo: venue.seo,
      siteName: venueChrome.companyName,
      fallbackTitle: venue.name,
      fallbackDescription: venue.hero.lead,
      path: `/businesses/${slug}`,
    })
  }
  const [data, chrome] = await Promise.all([getBusinessPage(slug, isEnabled), getSiteChrome()])
  if (!data) return {}
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: data.name,
    fallbackDescription: data.hero.lead,
    path: `/businesses/${data.slug}`,
  })
}

export default async function BusinessPage({ params }: Props) {
  const { slug } = await params
  const { isEnabled } = await draftMode()

  if (slug === 'hospitality' || slug === 'poultry') {
    const [venue, venueChrome] = await Promise.all([
      slug === 'hospitality' ? getHotelPage(isEnabled) : getPoultryPage(isEnabled),
      getSiteChrome(),
    ])
    if (!venue) notFound()
    const crumbs = [
      { label: venueChrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
      { label: venueChrome.nav.businessesLabel },
      { label: venue.name },
    ]
    return (
      <>
        {isEnabled ? <LivePreviewListener /> : null}
        {venue.slug === 'hospitality' ? (
          <HotelPage crumbs={crumbs} data={venue} />
        ) : (
          <PoultryPage crumbs={crumbs} data={venue} />
        )}
      </>
    )
  }

  const [data, chrome] = await Promise.all([getBusinessPage(slug, isEnabled), getSiteChrome()])
  if (!data) notFound()

  const isOm = data.kind === 'om'
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <BusinessState firstService={data.services?.items[0]?.key ?? ''}>
        <SubNav items={data.nav} label={LABELS.onThisPage} />
        <BusinessHero
          crumbs={[
            { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
            { label: chrome.nav.businessesLabel },
            { label: data.name },
          ]}
          data={data}
        />
        {data.om?.story ? <Story story={data.om.story} /> : null}
        {data.om?.road ? <Road road={data.om.road} /> : null}
        <Overview data={data} />
        {data.services ? (
          <Services
            iconSet={KIND_ICON_SET[data.kind]}
            items={data.services.items}
            links={{
              mapKeys: data.map?.serviceKeys ?? [],
              hasFlagship: Boolean(data.flagship),
              galleryId:
                data.kind === 'mep' && data.media?.kind === 'gallery' ? data.media.id : null,
            }}
            section={data.services.section}
          />
        ) : null}
        {data.approach ? (
          <Stepper section={data.approach.section} steps={data.approach.steps} />
        ) : null}
        <Flagship data={data}>{data.om?.gantt ? <Gantt gantt={data.om.gantt} /> : null}</Flagship>
        <MediaBlock data={data} />
        {data.om?.route ? <RouteMap name={data.name} route={data.om.route} /> : null}
        {data.map ? <WhereWeWork map={data.map} name={data.name} /> : null}
        {isOm ? null : <Journey data={data} />}
        <Impact data={data} />
        <Team data={data} />
        {data.estimator ? <Estimator data={data.estimator} /> : null}
        <Others data={data} />
        {data.cta ? (
          <CtaBand
            lead={data.cta.text}
            primary={data.cta.button}
            title={data.cta.heading}
            tone="orange"
          />
        ) : null}
      </BusinessState>
    </>
  )
}
