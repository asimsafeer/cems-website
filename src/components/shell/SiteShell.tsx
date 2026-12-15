import { getSiteChrome } from '@/lib/site'

import { Footer } from './Footer'
import { Header } from './Header'

/** Skip link, header, main landmark and footer. Content for both comes from the CMS globals. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const chrome = await getSiteChrome()

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Header
        businessMenu={chrome.nav.businessMenu}
        businessesLabel={chrome.nav.businessesLabel}
        cta={chrome.nav.cta}
        leadingLinks={chrome.nav.leadingLinks}
        logoAlt={`${chrome.shortName}, ${chrome.companyName.replace(/\s*\(.*\)$/, '')}`}
        trailingLinks={chrome.nav.trailingLinks}
      />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer chrome={chrome} />
    </>
  )
}
