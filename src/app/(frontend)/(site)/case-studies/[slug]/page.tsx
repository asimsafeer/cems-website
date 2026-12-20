import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbLd, caseStudyLd } from '@/lib/seo/jsonld'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { CaseDetail } from '@/components/projects/CaseDetail'
import { lexicalToText } from '@/lib/contentRules'
import { pageMetadata } from '@/lib/pages/metadata'
import { getCaseStudy, getPublishedSlugs } from '@/lib/pages/projects'
import { getSiteChrome } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = true

export async function generateStaticParams() {
  return (await getPublishedSlugs('case-studies')).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getCaseStudy(slug, isEnabled), getSiteChrome()])
  if (!data) return {}
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: data.title,
    fallbackDescription: lexicalToText(data.intro).slice(0, 200),
    path: `/case-studies/${slug}`,
  })
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getCaseStudy(slug, isEnabled), getSiteChrome()])
  if (!data) notFound()
  const crumbs = [
    { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
    { label: 'Projects', href: '/projects#cases' },
    { label: data.tabLabel },
  ]
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          caseStudyLd({
            title: data.title,
            description: data.seo.description || lexicalToText(data.intro).slice(0, 300),
            path: `/case-studies/${slug}`,
            imageUrl: data.seo.image?.url,
            publisherName: chrome.companyName,
          }),
        ]}
      />
      <CaseDetail crumbs={crumbs} data={data} />
    </>
  )
}
