import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { ProjectDetail } from '@/components/projects/ProjectDetail'
import { pageMetadata } from '@/lib/pages/metadata'
import { getProject, getPublishedSlugs } from '@/lib/pages/projects'
import { getSiteChrome } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

// Pages are built for the projects that exist at build time; a project published later is built on
// its first visit and refreshed by tag when it changes (Phase 2 revalidation).
export const dynamicParams = true

export async function generateStaticParams() {
  return (await getPublishedSlugs('projects')).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getProject(slug, isEnabled), getSiteChrome()])
  if (!data) return {}
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: data.title,
    fallbackDescription: [data.client, data.place, data.sector?.label].filter(Boolean).join(' · '),
    path: `/projects/${slug}`,
  })
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getProject(slug, isEnabled), getSiteChrome()])
  if (!data) notFound()
  const crumbs = [
    { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
    { label: data.title },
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
      <ProjectDetail crumbs={crumbs} data={data} />
    </>
  )
}
