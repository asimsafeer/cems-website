import Image from 'next/image'
import Link from 'next/link'

import { isExternal } from '@/lib/href'
import type { SiteChrome, Social } from '@/lib/site'

const icons: Record<Social['platform'], React.ReactNode> = {
  linkedin: (
    <svg aria-hidden="true" fill="currentColor" focusable="false" viewBox="0 0 24 24">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75V21h-4z" />
    </svg>
  ),
  facebook: (
    <svg aria-hidden="true" fill="currentColor" focusable="false" viewBox="0 0 24 24">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46H16.6V4.45A20 20 0 0 0 14.3 4.3c-2.3 0-3.8 1.4-3.8 3.96v2.24H8v3h2.5V21z" />
    </svg>
  ),
  instagram: (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <rect height="17" rx="5" width="17" x="3.5" y="3.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" fill="currentColor" r="1" stroke="none" />
    </svg>
  ),
}

const platformName: Record<Social['platform'], string> = {
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
  instagram: 'Instagram',
}

export function Footer({ chrome, now = new Date() }: { chrome: SiteChrome; now?: Date }) {
  const { florid } = chrome
  const year = now.getFullYear()

  return (
    <footer className="footer band" id="footer">
      <div className="footer__grid">
        <div className="footer__brand">
          <Image
            alt={chrome.shortName}
            height={136}
            sizes="155px"
            src="/brand/cems-logo-white.png"
            width={440}
          />
          <p>
            {chrome.addressLines.map((line, index) => (
              <span key={line}>
                {index > 0 ? <br /> : null}
                {line}
              </span>
            ))}
          </p>
          <p className="footer__inline">
            <a href={`mailto:${chrome.email}`}>{chrome.email}</a>
            <br />
            <a href={`tel:${chrome.phoneHref}`}>{chrome.phoneDisplay}</a>
          </p>
          {chrome.socials.length > 0 ? (
            <div
              aria-label={`${chrome.shortName} on social media`}
              className="footer__social"
              role="group"
            >
              {chrome.socials.map((social) => (
                <a
                  key={social.platform}
                  aria-label={`${chrome.shortName} on ${platformName[social.platform]}`}
                  href={social.url}
                  rel="noopener"
                  target="_blank"
                >
                  {icons[social.platform]}
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <h3>{chrome.nav.businessesLabel}</h3>
          {chrome.nav.businessMenu.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </div>

        <div>
          <h3>Company</h3>
          {chrome.nav.footerCompanyLinks.map((item) =>
            isExternal(item.href) ? (
              <a key={item.href} href={item.href} rel="noopener" target="_blank">
                {item.label}
              </a>
            ) : (
              <Link key={item.href + item.label} href={item.href}>
                {item.label}
              </Link>
            ),
          )}
        </div>

        <div>
          <h3>{florid.title}</h3>
          <Link href={florid.pageHref}>{florid.pageLabel}</Link>
          <a href={florid.websiteUrl} rel="noopener" target="_blank">
            {florid.websiteLabel}
          </a>
          <a href={`tel:${florid.phoneHref}`}>{florid.phoneDisplay}</a>
          <a href={`mailto:${florid.email}`}>{florid.email}</a>
        </div>

        <div className="footer__legal">
          <span>
            © {year} {chrome.companyName}. All rights reserved.
          </span>
          <span>{chrome.locationLine}</span>
          <Link href="/privacy">Privacy notice</Link>
        </div>
      </div>
    </footer>
  )
}
