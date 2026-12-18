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
  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? ''
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      ...(crumb.href ? { item: `${base}${crumb.href}` } : {}),
    })),
  }
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        type="application/ld+json"
      />
      <CaseDetail crumbs={crumbs} data={data} />
    </>
  )
}
