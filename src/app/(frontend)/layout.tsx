import type { Metadata, Viewport } from 'next'

import { Analytics } from '@vercel/analytics/next'
import { Archivo } from 'next/font/google'
import React from 'react'

import { AnalyticsEvents } from '@/components/seo/AnalyticsEvents'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { cn } from '@/utilities/ui'
import { getServerSideURL } from '@/utilities/getURL'

import './globals.css'

// Brand typeface, self-hosted by next/font at build time (no request to Google at runtime).
const archivo = Archivo({
  // 'optional': the font is preloaded, so it is normally ready for the first paint; if it is not
  // (a very slow first visit) the fallback stays for that page view instead of swapping later and
  // shifting the layout.
  display: 'optional',
  subsets: ['latin'],
  variable: '--font-archivo',
  weight: ['400', '600', '700', '800'],
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={cn(archivo.variable)} lang="en" suppressHydrationWarning>
      <head>
        <InitTheme />
      </head>
      <body>
        <Providers>{children}</Providers>
        {/* The insights script only exists on Vercel; elsewhere it would 404. */}
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <AnalyticsEvents />
          </>
        ) : null}
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  applicationName: 'CEMS',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#131313' },
  ],
}
