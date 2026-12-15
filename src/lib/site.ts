import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import {
  type BrandLogoKey,
  type SocialPlatform,
  brandLogos,
  navigationDefaults,
  siteSettingsDefaults,
} from './siteDefaults'
import { safeHref } from './href'

export type NavLink = { label: string; href: string }
export type BusinessLink = NavLink & { logoSrc: string; subtitle: string }
export type Social = { platform: SocialPlatform; url: string }

export type SiteChrome = {
  companyName: string
  shortName: string
  addressLines: string[]
  email: string
  phoneDisplay: string
  phoneHref: string
  locationLine: string
  socials: Social[]
  florid: {
    title: string
    pageLabel: string
    pageHref: string
    websiteLabel: string
    websiteUrl: string
    phoneDisplay: string
    phoneHref: string
    email: string
  }
  nav: {
    leadingLinks: NavLink[]
    businessesLabel: string
    businessMenu: BusinessLink[]
    trailingLinks: NavLink[]
    cta: NavLink
    footerCompanyLinks: NavLink[]
  }
}

type Maybe<T> = T | null | undefined

const links = (rows: Maybe<{ label?: Maybe<string>; href?: Maybe<string> }[]>): NavLink[] =>
  (rows ?? [])
    .filter((row) => row.label && row.href)
    .map((row) => ({ label: row.label as string, href: safeHref(row.href) }))

function normalise(
  settings: Record<string, unknown>,
  navigation: Record<string, unknown>,
): SiteChrome {
  const s = { ...siteSettingsDefaults, ...settings } as typeof siteSettingsDefaults
  const n = { ...navigationDefaults, ...navigation } as unknown as typeof navigationDefaults
  const florid = { ...siteSettingsDefaults.florid, ...(settings.florid as object | undefined) }

  return {
    companyName: s.companyName,
    shortName: s.shortName,
    addressLines: String(s.addressLines)
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    email: s.email,
    phoneDisplay: s.phoneDisplay,
    phoneHref: s.phoneHref,
    locationLine: s.locationLine,
    socials: (s.socials ?? [])
      .filter((social) => social.url)
      .map((social) => ({ platform: social.platform, url: safeHref(social.url) })),
    florid: {
      ...florid,
      pageHref: safeHref(florid.pageHref),
      websiteUrl: safeHref(florid.websiteUrl),
    },
    nav: {
      leadingLinks: links(n.leadingLinks),
      businessesLabel: n.businessesLabel,
      businessMenu: (n.businessMenu ?? []).map((item) => ({
        label: item.label,
        href: safeHref(item.href),
        subtitle: item.subtitle,
        logoSrc: brandLogos[item.logoKey as BrandLogoKey] ?? brandLogos.energy,
      })),
      trailingLinks: links(n.trailingLinks),
      cta: { label: n.cta?.label ?? navigationDefaults.cta.label, href: safeHref(n.cta?.href) },
      footerCompanyLinks: links(n.footerCompanyLinks),
    },
  }
}

async function readChrome(): Promise<SiteChrome> {
  try {
    const payload = await getPayload({ config })
    const [settings, navigation] = await Promise.all([
      payload.findGlobal({ slug: 'site-settings', depth: 0 }),
      payload.findGlobal({ slug: 'navigation', depth: 0 }),
    ])
    return normalise(
      settings as unknown as Record<string, unknown>,
      navigation as unknown as Record<string, unknown>,
    )
  } catch (error) {
    // The shell must never take the site down: fall back to the prototype defaults and say so.
    console.error('Could not read site-settings / navigation, using defaults:', error)
    return normalise({}, {})
  }
}

/** Shared shell content (header, footer). Cached; revalidated when either global is saved. */
export const getSiteChrome = unstable_cache(readChrome, ['site-chrome'], {
  tags: ['global_site-settings', 'global_navigation'],
})
