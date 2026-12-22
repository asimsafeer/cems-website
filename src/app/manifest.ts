import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CEMS',
    short_name: 'CEMS',
    description:
      'CEMS: energy, MEP, operations and maintenance, hospitality and poultry in Pakistan.',
    start_url: '/',
    display: 'browser',
    background_color: '#ffffff',
    theme_color: '#1e1e1e',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  }
}
