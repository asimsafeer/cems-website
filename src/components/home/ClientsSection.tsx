import { Marquee, type MarqueeItem } from '@/components/ui/Marquee'
import { Band } from '@/components/ui/primitives'
import type { HomeData } from '@/lib/pages/home'

import { Head } from './Head'

/** The clients and partners the company may show. With none, the whole section is left out. */
export function ClientsSection({ data }: { data: HomeData['clients'] }) {
  if (data.items.length === 0) return null
  const items: MarqueeItem[] = data.items.map((client) => ({
    id: String(client.id),
    label: client.name,
    ...(client.logo
      ? { src: client.logo.url, width: client.logo.width, height: client.logo.height }
      : {}),
    wide: client.wide,
  }))
  return (
    <Band className="clients" id="clients">
      <Head section={data.section} />
      <Marquee items={items} label={data.section.heading || 'Clients and partners'} />
    </Band>
  )
}
