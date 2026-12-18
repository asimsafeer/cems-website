import Link from 'next/link'

import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import type { HomeData } from '@/lib/pages/home'

export function WhoWeAre({ data }: { data: HomeData['who'] }) {
  const { section } = data
  if (!section.heading && !section.lead) return null
  return (
    <Band id="who" tone="grey">
      <div className="split">
        <div>
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          {section.heading ? <h2>{section.heading}</h2> : null}
          {section.lead ? <p className="lead">{section.lead}</p> : null}
          {data.values.length > 0 ? (
            <ul className="values">
              {data.values.map((value) => (
                <li key={value.title}>
                  <b>{value.title}</b>
                  <span>{value.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {data.link ? (
            <Link className="link-go" href={data.link.href}>
              {data.link.label}
            </Link>
          ) : null}
        </div>
        {data.image ? (
          <div className="split__image">
            <Media
              alt={data.image.alt}
              decorative={data.image.decorative}
              media={data.image}
              sizes="(min-width: 900px) 560px, 100vw"
            />
          </div>
        ) : null}
      </div>
    </Band>
  )
}
