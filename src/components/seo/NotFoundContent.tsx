'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import type { NearbyCandidate } from '@/lib/seo/nearby'

type Props = { quickLinks: NearbyCandidate[] }

/** Body of the 404 page: what happened, where to go, and pages near the address that was typed. */
export function NotFoundContent({ quickLinks }: Props) {
  const pathname = usePathname() ?? ''
  const [nearby, setNearby] = useState<NearbyCandidate[]>([])

  useEffect(() => {
    if (!pathname) return
    let live = true
    fetch(`/suggest?path=${encodeURIComponent(pathname)}`)
      .then((response) => (response.ok ? response.json() : { pages: [] }))
      .then((data: { pages?: NearbyCandidate[] }) => live && setNearby(data.pages ?? []))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [pathname])

  return (
    <div className="wrap notfound">
      {/* Set here as well: the 404 page is drawn in the browser, which drops the server-sent title. */}
      <title>Page not found | CEMS</title>
      <p className="eyebrow">Error 404</p>
      <h1>This page could not be found</h1>
      <p className="lead">
        The address may have been typed incorrectly, or the page has moved. These links should get
        you back on track.
      </p>
      {nearby.length > 0 ? (
        <section aria-labelledby="nf-nearby">
          <h2 id="nf-nearby">Did you mean one of these?</h2>
          <ul className="notfound__list">
            {nearby.map((page) => (
              <li key={page.path}>
                <Link href={page.path}>{page.label}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section aria-labelledby="nf-links">
        <h2 id="nf-links">Start from here</h2>
        <ul className="notfound__list">
          {quickLinks.map((page) => (
            <li key={page.path}>
              <Link href={page.path}>{page.label}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
