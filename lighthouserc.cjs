// Lighthouse CI: mobile profile (the default), every template, hard budgets from plan Phase 9.
// Run against a built, running site:  pnpm build && pnpm start &  pnpm lighthouse:ci
// The build should use VERCEL_ENV=production so pages are indexable (a noindex page scores lower on SEO).
const fs = require('node:fs')

const base = (process.env.LHCI_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const paths = fs.existsSync('.lighthouseci/urls.json')
  ? JSON.parse(fs.readFileSync('.lighthouseci/urls.json', 'utf8'))
  : ['/', '/about', '/projects', '/contact', '/privacy']

module.exports = {
  ci: {
    collect: {
      url: paths.map((p) => `${base}${p}`),
      numberOfRuns: 2,
      settings: {
        // The audited pages are long; the default mobile throttling is kept on purpose.
        chromeFlags: '--no-sandbox --disable-dev-shm-usage',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:best-practices': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:seo': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'largest-contentful-paint': [
          'error',
          { maxNumericValue: 2500, aggregationMethod: 'median-run' },
        ],
        'cumulative-layout-shift': [
          'error',
          { maxNumericValue: 0.05, aggregationMethod: 'median-run' },
        ],
        // Total blocking time is the lab stand-in for INP (200 ms budget).
        'total-blocking-time': ['error', { maxNumericValue: 200, aggregationMethod: 'median-run' }],
        'errors-in-console': ['error', { minScore: 1 }],
        'is-crawlable': ['error', { minScore: 1 }],
        'uses-responsive-images': ['warn', { minScore: 0.9 }],
        'unsized-images': ['error', { minScore: 1 }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
}
