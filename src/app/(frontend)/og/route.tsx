import { ImageResponse } from 'next/og'

// The share card used when a page has no image of its own: brand colours, company name, tagline.
// Static output: generated once and cached.
export const dynamic = 'force-static'

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#1e1e1e',
        color: '#ffffff',
        padding: 80,
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 28, height: 28, background: '#ea7622', borderRadius: 14 }} />
        <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 4 }}>CEMS</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05 }}>
          Energy, infrastructure and hospitality, delivered.
        </div>
        <div style={{ fontSize: 34, color: '#f6b888' }}>
          Energy · MEP · O&amp;M · Hospitality · Poultry
        </div>
      </div>
      <div style={{ height: 8, width: 200, background: '#ea7622' }} />
    </div>,
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000' },
    },
  )
}
