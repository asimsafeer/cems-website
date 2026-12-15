/** Allow only links that are safe to render from CMS input. */
export function safeHref(input: string | null | undefined): string {
  const href = (input ?? '').trim()
  if (!href) return '#'
  if (href.startsWith('/') && !href.startsWith('//')) return href
  if (href.startsWith('#')) return href
  if (/^(https:\/\/|mailto:|tel:)/i.test(href)) return href
  return '/'
}

export function isExternal(href: string): boolean {
  return /^https:\/\//i.test(href)
}

/** Path portion of an internal href, without hash or query. */
export function pathOf(href: string): string {
  const [path = ''] = href.split(/[?#]/)
  return path || '/'
}

/** True when `pathname` is the page `href` points to. Home only matches exactly. */
export function isCurrent(pathname: string, href: string): boolean {
  if (isExternal(href) || href.startsWith('mailto:') || href.startsWith('tel:')) return false
  const target = pathOf(href)
  if (href.startsWith('#')) return false
  return pathname === target
}
