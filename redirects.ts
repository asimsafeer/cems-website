import type { NextConfig } from 'next'

import { LEGACY_REDIRECTS } from './src/lib/legacyRedirects'

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header' as const,
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  // `statusCode: 301` (not `permanent: true`, which sends 308) so search engines and old links see a classic 301.
  const legacyPages = LEGACY_REDIRECTS.map(({ from, to }) => ({
    source: from,
    destination: to,
    statusCode: 301 as const,
  }))

  return [internetExplorerRedirect, ...legacyPages]
}
