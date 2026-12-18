import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
import { redirects } from './redirects'
import { getEnv } from './src/env'

// Fail the build early, with a readable message, when a required variable is missing.
const env = getEnv()

const NEXT_PUBLIC_SERVER_URL = env.NEXT_PUBLIC_SERVER_URL

const nextConfig: NextConfig = {
  // Temporarily required on Windows until Next.js fixes Turbopack Sass resolution.
  // See: https://github.com/vercel/next.js/issues/86431
  sassOptions: {
    loadPaths: ['./node_modules/@payloadcms/ui/dist/scss/'],
  },
  images: {
    // The image optimiser refuses to fetch from a private address. Tests serve media from the site's
    // own origin (http://localhost), so allow it there only; a deployed site is never on localhost.
    dangerouslyAllowLocalIP: /^http:\/\/localhost(:\d+)?$/.test(NEXT_PUBLIC_SERVER_URL),
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      // Static brand assets shipped in /public/brand.
      {
        pathname: '/brand/**',
      },
    ],
    qualities: [75, 100],
    remotePatterns: [
      // The site itself and the public R2 media domain.
      ...[NEXT_PUBLIC_SERVER_URL, env.R2_PUBLIC_URL].map((item) => {
        const url = new URL(item)

        return {
          hostname: url.hostname,
          protocol: url.protocol.replace(':', '') as 'http' | 'https',
        }
      }),
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  reactStrictMode: true,
  experimental: {
    // The site's stylesheet is about 28 KB. Inlining it in the HTML removes the render-blocking
    // request chain (HTML, then CSS, then first paint) that held back every page's first paint.
    inlineCss: true,
  },
  redirects,
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
