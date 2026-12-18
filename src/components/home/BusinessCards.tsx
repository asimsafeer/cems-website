import Link from 'next/link'

import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import type { HomeData } from '@/lib/pages/home'

import { Head } from './Head'

export function BusinessCards({ data }: { data: HomeData['businesses'] }) {
  if (data.items.length === 0) return null
  return (
    <Band id="businesses">
      <Head section={data.section} />
      <ul className="bgrid">
        {data.items.map((business) => (
          <Reveal key={business.id} as="li">
            <Link className="bcard" href={business.href}>
              <span className="bcard__photo">
                <Media
                  decorative
                  media={business.image}
                  sizes="(min-width: 1100px) 220px, (min-width: 600px) 33vw, 50vw"
                />
                <span className="bcard__logo">
                  <Media decorative media={business.logo} sizes="40px" />
                </span>
              </span>
              <span className="bcard__body">
                <h3>{business.name}</h3>
                {business.cardDescription ? <p>{business.cardDescription}</p> : null}
                <span className="bcard__go">Explore →</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </Band>
  )
}
