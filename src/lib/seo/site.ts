import { getServerSideURL } from '@/utilities/getURL'

/** Short brand used in page titles: `About | CEMS`. */
export const BRAND = 'CEMS'

/** Length guidance shown to editors and enforced by `pnpm check:seo`. */
export const TITLE_MAX = 70
export const DESCRIPTION_MIN = 50
export const DESCRIPTION_MAX = 160

/** Absolute origin of this deployment, no trailing slash. */
export const siteOrigin = (): string => getServerSideURL().replace(/\/$/, '')

/** An absolute URL for a site path such as `/about`. */
export const absoluteUrl = (path: string): string => {
  if (/^https?:\/\//i.test(path)) return path
  return `${siteOrigin()}${path.startsWith('/') ? path : `/${path}`}`
}

/**
 * Whether search engines may index this deployment. Only the production deployment may be
 * indexed: Vercel previews and local builds are `noindex`. Off Vercel, a site on a real
 * (non-localhost) address is treated as production.
 */
export function isIndexable(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.VERCEL_ENV) return env.VERCEL_ENV === 'production'
  const url = env.NEXT_PUBLIC_SERVER_URL ?? ''
  return url !== '' && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(url)
}
