import { expect, test } from '@playwright/test'

import { FIXED_REDIRECTS } from '../../src/lib/legacyRedirects'

// The old prototype and WordPress addresses answer with a permanent redirect to the new routes. The new pages
// arrive in Phases 4 to 8; this checks the redirect itself, not the page behind it.
test.describe('old addresses', () => {
  for (const { from, to } of FIXED_REDIRECTS) {
    test(`${from} redirects to ${to} with a 301`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 })
      expect(response.status()).toBe(301)
      expect(new URL(response.headers().location ?? '', 'http://localhost').pathname).toBe(to)
    })
  }

  test('a WordPress address with its trailing slash reaches the new page', async ({ request }) => {
    const response = await request.get('/about-us/')
    expect(response.status()).toBe(200)
    expect(new URL(response.url()).pathname).toBe('/about')
  })

  test('a link with an anchor keeps working: the 301 leaves the fragment to the browser', async ({
    request,
  }) => {
    const response = await request.get('/contact.html', { maxRedirects: 0 })
    expect(response.headers().location).toBe('/contact')
  })
})
