import Link from 'next/link'

import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import type { HomeData } from '@/lib/pages/home'

import { Head } from './Head'

export function Ventures({ data }: { data: HomeData['ventures'] }) {
  if (data.items.length === 0) return null
  return (
    <Band id="ventures">
      <Head section={data.section} />
      <ul className="ventures">
        {data.items.map((venture) => (
          <li key={venture.id}>
            <Link className="vcard" href={venture.business.href}>
              <span aria-hidden="true" className="vcard__bg">
                <Media
                  decorative
                  media={venture.business.image}
                  sizes="(min-width: 900px) 50vw, 100vw"
                />
              </span>
              <span className="vcard__body">
                <span className="vcard__logo">
                  <Media decorative media={venture.business.logo} sizes="42px" />
                </span>
                <h3>{venture.title}</h3>
                {venture.text ? <p>{venture.text}</p> : null}
                <span className="vcard__go">Discover {venture.business.name} →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Band>
  )
}
