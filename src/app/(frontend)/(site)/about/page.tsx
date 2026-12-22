import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbLd } from '@/lib/seo/jsonld'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { AboutHero } from '@/components/about/Hero'
import { Businesses, Impact, Journey, Outreach, Story, Values } from '@/components/about/Sections'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { CtaBand } from '@/components/ui/primitives'
import { SubNav } from '@/components/ui/SubNav'
import { getAboutData } from '@/lib/pages/about'
import { pageMetadata } from '@/lib/pages/metadata'
import { getSiteChrome } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getAboutData(isEnabled), getSiteChrome()])
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: [data.hero.title, data.hero.titleAccent].filter(Boolean).join(' '),
    fallbackDescription: data.hero.lead,
    path: '/about',
  })
}

export default async function AboutPage() {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getAboutData(isEnabled), getSiteChrome()])

  // Only sections that actually render get a pill.
  const items = [
    data.who.heading && { id: 'story', label: data.who.heading },
    data.values.items.length > 0 && { id: 'values', label: data.values.section.heading },
    data.businesses.items.length > 0 && {
      id: 'businesses',
      label: data.businesses.section.heading,
    },
    data.journey.section.heading && { id: 'journey', label: data.journey.section.heading },
    data.outreach.section.heading && { id: 'outreach', label: data.outreach.section.heading },
    data.impact.section.heading && { id: 'impact', label: data.impact.section.heading },
  ].filter((item): item is { id: string; label: string } => Boolean(item && item.label))

  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd
        data={breadcrumbLd([
          { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
          { label: 'About us' },
        ])}
      />
      <SubNav items={items} label="On this page" />
      <AboutHero
        crumbs={[
          { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
          { label: chrome.nav.leadingLinks[1]?.label ?? 'About us' },
        ]}
        data={data}
      />
      <Story data={data.who} />
      <Values data={data.values} />
      <Businesses data={data.businesses} />
      <Journey data={data.journey} />
      <Outreach data={data.outreach} />
      <Impact data={data.impact} />
      {data.cta.heading && data.cta.button ? (
        <CtaBand
          lead={data.cta.text}
          primary={data.cta.button}
          title={data.cta.heading}
          tone="orange"
        />
      ) : null}
    </>
  )
}
