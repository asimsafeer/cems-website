import { expect, test } from '@playwright/test'

import { watchProblems } from '../helpers/problems'
import { MISSING_ROUTE, PUBLIC_ROUTES } from '../helpers/routes'

test.describe('security headers', () => {
  for (const path of [...PUBLIC_ROUTES, MISSING_ROUTE, '/admin/login', '/api/users/me']) {
    test(`${path} carries the security headers`, async ({ request }) => {
      const response = await request.get(path)
      const h = response.headers()
      expect(h['strict-transport-security']).toBe('max-age=31536000; includeSubDomains')
      expect(h['x-content-type-options']).toBe('nosniff')
      expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
      expect(h['permissions-policy']).toContain('camera=()')
      expect(h['cross-origin-opener-policy']).toBe('same-origin')
      const csp = h['content-security-policy'] ?? ''
      expect(csp).toContain("object-src 'none'")
      expect(csp).toContain("frame-ancestors 'self'")
      expect(csp).toContain('https://challenges.cloudflare.com')
      expect(csp).not.toContain('unsafe-eval')
      expect(h['x-powered-by'] ?? '').not.toMatch(/Next\.js/)
    })
  }
})

test.describe('CSP produces no violations in the browser', () => {
  for (const path of [...PUBLIC_ROUTES, '/admin/login']) {
    test(`${path}`, async ({ page }) => {
      const violations: string[] = []
      page.on('console', (m) => {
        if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text())
      })
      const { problems } = watchProblems(page)
      await page.goto(path)
      await page.waitForLoadState('load')
      expect(violations).toEqual([])
      // The admin login page may log unrelated third-party noise in dev; it must not here.
      expect(problems.filter((p) => !/\/team/.test(p))).toEqual([])
    })
  }
})

test.describe('404 and error pages', () => {
  test('an unknown address shows the branded 404 with helpful links and a 404 status', async ({
    page,
  }) => {
    const response = await page.goto(MISSING_ROUTE)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page could not be found')
    await expect(page.getByRole('link', { name: 'Contact us' }).first()).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    // The site shell is there: header navigation and footer.
    await expect(page.getByRole('contentinfo')).toBeVisible()
  })

  test('a mistyped project address suggests the real one', async ({ page }) => {
    await page.goto('/projects/gabral-kalam-hydropower-plnt')
    await expect(page.getByRole('link', { name: /Gabral kalam hydropower plant/i })).toBeVisible()
  })

  test('a thrown server error shows a plain message with no stack trace or secret', async ({
    page,
  }) => {
    const response = await page.goto('/_error-test')
    expect(response?.status()).toBe(500)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      /could not load|went wrong/i,
    )
    const html = await page.content()
    expect(html).not.toContain('secret-value-12345')
    expect(html).not.toContain('/srv/app/secret.ts')
    expect(html).not.toMatch(/at\s+\S+\s+\(.+:\d+:\d+\)/)
  })
})

test.describe('API exposure', () => {
  test('the GraphQL playground is off outside development', async ({ request }) => {
    const response = await request.get('/api/graphql-playground')
    expect([404, 403, 405]).toContain(response.status())
  })

  test('introspection is refused', async ({ request }) => {
    const response = await request.post('/api/graphql', {
      data: { query: '{ __schema { queryType { name } } }' },
    })
    const body = await response.text()
    expect(body).not.toContain('"queryType"')
  })

  test('the internal redirect list is not public', async ({ request }) => {
    expect((await request.get('/redirects-map')).status()).toBe(404)
  })

  test('uploads require a login', async ({ request }) => {
    const response = await request.post('/api/media', { multipart: { alt: 'x' } })
    expect([401, 403]).toContain(response.status())
    const docs = await request.post('/api/documents', { multipart: { alt: 'x' } })
    expect([401, 403]).toContain(docs.status())
  })
})
