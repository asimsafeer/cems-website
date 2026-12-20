import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbLd } from '@/lib/seo/jsonld'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { ProjectsPage } from '@/components/projects/ProjectsPage'
import { pageMetadata } from '@/lib/pages/metadata'
import { getProjectsPage } from '@/lib/pages/projects'
import { getSiteChrome } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getProjectsPage(isEnabled), getSiteChrome()])
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: data.hero.title || 'Projects',
    fallbackDescription: data.hero.lead,
    path: '/projects',
  })
}

export default async function Projects() {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getProjectsPage(isEnabled), getSiteChrome()])
  const crumbs = [
    { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
    { label: 'Projects' },
  ]
  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd data={breadcrumbLd(crumbs)} />
      <ProjectsPage crumbs={crumbs} data={data} />
    </>
  )
}
