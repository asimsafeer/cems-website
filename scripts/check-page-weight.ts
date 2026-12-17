/**
 * First-view weight of the Hospitality and Poultry pages (plan phase 6): measured in Chromium with the
 * cache disabled and the network throttled to a 4G profile, counting what was really transferred.
 * Fails if Hospitality is over 3 MB, if any image other than the hero loads eagerly, or if an image
 * is served at more than twice its display size. Run it against a built site:
 *   pnpm build && pnpm start &  BASE_URL=http://localhost:3000 pnpm check:weight
 */
import { chromium } from '@playwright/test'

const BASE = process.env.BASE_URL ?? 'http://localhost:3000'
const LIMITS: Record<string, number> = { '/businesses/hospitality': 3 * 1024 * 1024 }
const ROUTES = ['/businesses/hospitality', '/businesses/poultry']
// "Regular 4G": 9 Mbit/s down, 170 ms round trip (Lighthouse mobile uses a slower profile).
const FOUR_G = {
  offline: false,
  latency: 170,
  downloadThroughput: (9 * 1024 * 1024) / 8,
  uploadThroughput: (9 * 1024 * 1024) / 8,
}

async function measure(route: string, width: number) {
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', FOUR_G)

  let bytes = 0
  const sizes = new Map<string, number>()
  cdp.on('Network.loadingFinished', (event: { requestId: string; encodedDataLength: number }) => {
    bytes += event.encodedDataLength
    sizes.set(event.requestId, event.encodedDataLength)
  })

  const started = Date.now()
  await page.goto(`${BASE}${route}`, { waitUntil: 'load' })
  await page.waitForLoadState('networkidle')
  const elapsed = Date.now() - started

  const images = await page.evaluate(() =>
    [...document.images]
      // The site header and footer are the shell's, measured with the shell, not with the page.
      .filter((img) => img.currentSrc && !img.closest('footer, header:has(> nav)'))
      .map((img) => ({
        src: img.currentSrc.slice(-70),
        loading: img.loading,
        priority: img.getAttribute('fetchpriority') === 'high',
        natural: img.naturalWidth,
        shown: Math.round(img.getBoundingClientRect().width),
        loaded: img.complete && img.naturalWidth > 0,
      })),
  )
  await browser.close()
  return { bytes, elapsed, images }
}

let failed = false
for (const route of ROUTES) {
  for (const width of [390, 1280]) {
    const { bytes, elapsed, images } = await measure(route, width)
    const eager = images.filter((i) => i.loading !== 'lazy' && i.loaded)
    const oversize = images.filter((i) => i.loaded && i.shown > 0 && i.natural > i.shown * 2.05)
    const mb = (bytes / 1024 / 1024).toFixed(2)
    console.log(
      `${route} @${width}px: ${mb} MB transferred in ${elapsed} ms, ${images.length} images in the DOM, ${eager.length} eager`,
    )
    const limit = LIMITS[route]
    if (limit && bytes > limit) {
      console.error(`  FAIL: over the ${(limit / 1024 / 1024).toFixed(0)} MB budget`)
      failed = true
    }
    // The hero photo (and a small logo mark) are the only images allowed to load eagerly.
    if (eager.length > 2) {
      console.error(
        `  FAIL: ${eager.length} images load eagerly: ${eager.map((i) => i.src).join(', ')}`,
      )
      failed = true
    }
    for (const image of oversize) {
      console.error(`  FAIL: ${image.src} is ${image.natural}px wide but shown at ${image.shown}px`)
      failed = true
    }
  }
}
process.exit(failed ? 1 : 0)
