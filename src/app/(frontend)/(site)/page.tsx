import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { BrtSpotlight } from '@/components/home/BrtSpotlight'
import { BusinessCards } from '@/components/home/BusinessCards'
import { ClientsSection } from '@/components/home/ClientsSection'
import { FeaturedProjects } from '@/components/home/FeaturedProjects'
import { Hero } from '@/components/home/Hero'
import { Numbers } from '@/components/home/Numbers'
import { Recognition } from '@/components/home/Recognition'
import { SdgGrid } from '@/components/home/SdgGrid'
import { Ventures } from '@/components/home/Ventures'
import { WhoWeAre } from '@/components/home/WhoWeAre'
import { JsonLd } from '@/components/seo/JsonLd'
import { chromeOrganizationLd } from '@/lib/seo/chrome'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { CtaBand } from '@/components/ui/primitives'
import { getHomeData } from '@/lib/pages/home'
import { pageMetadata } from '@/lib/pages/metadata'
import { getSiteChrome } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getHomeData(isEnabled), getSiteChrome()])
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: [data.hero.title, data.hero.titleAccent].filter(Boolean).join(' '),
    fallbackDescription: data.hero.lead,
    path: '/',
  })
}

export default async function HomePage() {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getHomeData(isEnabled), getSiteChrome()])

  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd data={chromeOrganizationLd(chrome)} />
      <Hero data={data} />
      <BusinessCards data={data.businesses} />
      <Numbers data={data.numbers} />
      <WhoWeAre data={data.who} />
      <FeaturedProjects data={data.projects} />
      <BrtSpotlight data={data.spotlight} />
      <Ventures data={data.ventures} />
      <Recognition data={data.recognition} />
      <ClientsSection data={data.clients} />
      <SdgGrid data={data.sdgs} />
      {data.cta.heading && data.cta.button ? (
        <CtaBand
          lead={data.cta.text}
          primary={data.cta.button}
          secondary={{ label: `Call ${chrome.phoneDisplay}`, href: `tel:${chrome.phoneHref}` }}
          title={data.cta.heading}
          tone="orange"
        />
      ) : null}
    </>
  )
}
