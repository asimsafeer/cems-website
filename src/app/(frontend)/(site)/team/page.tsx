import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { JsonLd } from '@/components/seo/JsonLd'
import { TeamPage } from '@/components/team/TeamPage'
import { getTeamData } from '@/lib/pages/team'
import { pageMetadata } from '@/lib/pages/metadata'
import { breadcrumbLd } from '@/lib/seo/jsonld'
import { getSiteChrome } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getTeamData(isEnabled), getSiteChrome()])
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: [data.hero.title, data.hero.titleAccent].filter(Boolean).join(' ') || 'Our team',
    fallbackDescription: data.hero.lead,
    path: '/team',
  })
}

export default async function Team() {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getTeamData(isEnabled), getSiteChrome()])
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd
        data={breadcrumbLd([
          { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
          { label: 'Our team' },
        ])}
      />
      <TeamPage data={data} />
    </>
  )
}
