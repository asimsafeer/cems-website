// Basic load test (plan Phase 10, task 4): 50 virtual users on the key pages and the form endpoint.
//   k6 run -e BASE_URL=https://staging.example.org scripts/load/k6-smoke.js
// Run it against STAGING, never production. The form step posts to a page that rejects the request
// (no Turnstile token), which exercises the endpoint and the rate limiter without creating enquiries.
import http from 'k6/http'
import { check, sleep } from 'k6'

const BASE = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const PAGES = [
  '/',
  '/about',
  '/businesses/energy',
  '/businesses/hospitality',
  '/projects',
  '/contact',
  '/privacy',
]

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '2m', target: 50 },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    'http_req_duration{kind:page}': ['p(95)<800'],
  },
}

export default function () {
  const path = PAGES[Math.floor(Math.random() * PAGES.length)]
  const page = http.get(`${BASE}${path}`, { tags: { kind: 'page' } })
  check(page, { 'page 200': (r) => r.status === 200 })

  if (Math.random() < 0.05) {
    // Without a valid token the server must refuse quickly, and after a few tries rate limit.
    const res = http.post(
      `${BASE}/contact`,
      { name: 'Load test', email: 'load@example.invalid' },
      { tags: { kind: 'form' } },
    )
    check(res, { 'form refused or rate limited, never 5xx': (r) => r.status < 500 })
  }
  sleep(1 + Math.random() * 2)
}
