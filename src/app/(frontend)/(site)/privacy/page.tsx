import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbLd } from '@/lib/seo/jsonld'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { RichText } from '@/components/ui/RichText'
import { Band, Breadcrumb } from '@/components/ui/primitives'
import { pageMetadata } from '@/lib/pages/metadata'
import { seoView } from '@/lib/pages/shared'
import { getSiteChrome } from '@/lib/site'

async function load(draft: boolean) {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'privacy-page', depth: 0, draft, overrideAccess: draft })
}
const cached = unstable_cache(() => load(false), ['page-privacy'], {
  tags: ['global_privacy-page'],
})

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [page, chrome] = await Promise.all([isEnabled ? load(true) : cached(), getSiteChrome()])
  return pageMetadata({
    seo: seoView(page.meta),
    siteName: chrome.companyName,
    fallbackTitle: page.title || 'Privacy notice',
    fallbackDescription: `How ${chrome.companyName} uses the details you send through its website.`,
    path: '/privacy',
  })
}

export default async function PrivacyPage() {
  const { isEnabled } = await draftMode()
  const [page, chrome] = await Promise.all([isEnabled ? load(true) : cached(), getSiteChrome()])
  const updated = page.updated
    ? new Date(page.updated).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : ''
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd
        data={breadcrumbLd([
          { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
          { label: page.title || 'Privacy notice' },
        ])}
      />
      <header className="band band--dark privacy-hero">
        <div className="wrap">
          <Breadcrumb
            items={[
              { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
              { label: page.title || 'Privacy notice' },
            ]}
          />
          <h1>{page.title || 'Privacy notice'}</h1>
          {updated ? <p className="lead">Last updated {updated}</p> : null}
        </div>
      </header>
      <Band>
        <div className="privacy-body">
          <RichText data={page.body as never} />
        </div>
      </Band>
    </>
  )
}
