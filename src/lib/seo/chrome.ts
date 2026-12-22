import type { SiteChrome } from '@/lib/site'

import { type OrgInput, organizationLd } from './jsonld'

/** Organization + LocalBusiness from the site settings (the same data the footer shows). */
export function chromeOrganizationLd(chrome: SiteChrome) {
  const input: OrgInput = {
    name: chrome.companyName,
    email: chrome.email,
    phone: `+${chrome.phoneHref.replace(/^\+/, '')}`,
    addressLines: chrome.addressLines,
    locality: chrome.locationLine,
    socialUrls: chrome.socials.map((s) => s.url).filter((url) => /^https?:\/\//.test(url)),
    logoUrl: '/brand/cems-logo-white.png',
  }
  return organizationLd(input)
}
