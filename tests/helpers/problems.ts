import type { Page } from '@playwright/test'

/**
 * Routes the shell links to that later phases build (plan README "Phase map"). Until a page exists,
 * Next prefetches it and gets a 404, which is expected and is the only failure tolerated.
 * Remove an entry the moment its phase ships.
 */
export const UNBUILT_ROUTES = [
  '/team',
  '/projects',
  '/contact',
  '/businesses/hospitality',
  '/businesses/poultry',
]

const isUnbuilt = (url: string) => {
  const path = new URL(url).pathname
  return UNBUILT_ROUTES.some((route) => path === route || path.startsWith(route))
}

/** Collects console errors/warnings, page errors and failed requests, minus the known unbuilt routes. */
export function watchProblems(page: Page) {
  const problems: string[] = []
  const unbuilt404 = { count: 0 }

  page.on('console', (message) => {
    if (!['error', 'warning'].includes(message.type())) return
    // The browser logs "Failed to load resource" for the unbuilt-route 404s without a URL; those are counted below.
    if (/Failed to load resource.*404/.test(message.text())) {
      unbuilt404.count += 1
      return
    }
    problems.push(`console ${message.type()}: ${message.text()}`)
  })
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))
  page.on('requestfailed', (request) => {
    if (isUnbuilt(request.url())) return
    problems.push(`request failed: ${request.url()} ${request.failure()?.errorText ?? ''}`)
  })
  page.on('response', (response) => {
    if (response.status() < 400) return
    if (response.status() === 404 && isUnbuilt(response.url())) return
    problems.push(`HTTP ${response.status()}: ${response.url()}`)
    // Any 404 console line without a matching unbuilt response would be an unexplained failure.
  })

  return { problems, unbuilt404 }
}
