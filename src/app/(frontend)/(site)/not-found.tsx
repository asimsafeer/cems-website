import type { Metadata } from 'next'

import { NotFoundContent } from '@/components/seo/NotFoundContent'
import type { NearbyCandidate } from '@/lib/seo/nearby'
import { getSiteChrome } from '@/lib/site'

export const metadata: Metadata = {
  title: { absolute: 'Page not found | CEMS' },
  robots: { index: false, follow: false },
}

export default async function NotFound() {
  const chrome = await getSiteChrome()
  const quickLinks: NearbyCandidate[] = [
    { path: '/', label: chrome.nav.leadingLinks[0]?.label ?? 'Home' },
    ...chrome.nav.businessMenu.map((item) => ({ path: item.href, label: item.label })),
    { path: '/projects', label: 'Projects' },
    { path: '/contact', label: 'Contact us' },
  ]
  return <NotFoundContent quickLinks={quickLinks} />
}
