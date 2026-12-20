import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { connection } from 'next/server'

import { CareersPage } from '@/components/careers/CareersPage'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { JsonLd } from '@/components/seo/JsonLd'
import { getCareersData } from '@/lib/pages/careers'
import { pageMetadata } from '@/lib/pages/metadata'
import { breadcrumbLd, jobPostingLd } from '@/lib/seo/jsonld'
import { getSiteChrome } from '@/lib/site'
import { lexicalToText } from '@/lib/contentRules'

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getCareersData(isEnabled), getSiteChrome()])
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: [data.hero.title, data.hero.titleAccent].filter(Boolean).join(' ') || 'Careers',
    fallbackDescription: data.hero.lead,
    path: '/careers',
  })
}

export default async function Careers() {
  // The form carries a signed token that is only good for two hours: render per request.
  await connection()
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getCareersData(isEnabled), getSiteChrome()])
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd
        data={[
          breadcrumbLd([
            { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
            { label: data.hero.title || 'Careers' },
          ]),
          ...data.jobs.map((job) =>
            jobPostingLd({
              title: job.title,
              descriptionHtml: lexicalToText(job.description) || job.title,
              validThrough: job.closes?.iso,
              location: job.location,
              hiringOrganization: chrome.companyName,
              path: `/careers#job-${job.id}`,
            }),
          ),
        ]}
      />
      <CareersPage data={data} />
    </>
  )
}
