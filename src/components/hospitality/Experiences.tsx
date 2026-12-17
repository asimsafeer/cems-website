'use client'

import { Head } from '@/components/business/Head'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { Tabs } from '@/components/ui/Tabs'
import type { HotelPageData } from '@/lib/pages/hotel'

import { HOTEL_LABELS } from './labels'

/** Dining, conference hall, gardens: tabs with arrow keys, and an image grid that fits 1 to 6 photos. */
export function Experiences({ data }: { data: NonNullable<HotelPageData['experiences']> }) {
  return (
    <Band aria-labelledby="experiences-h" id="experiences" tone="dark">
      <Head id="experiences-h" section={data.section} />
      <Tabs
        className="xtabs"
        label={HOTEL_LABELS.experiences}
        tabs={data.items.map((item) => ({
          id: item.key,
          label: item.name,
          content: (
            <div className="xpanel">
              <div>
                {item.heading ? <h3>{item.heading}</h3> : null}
                <p>{item.description}</p>
                {item.points.length > 0 ? (
                  <ul className="tick">
                    {item.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {item.images.length > 0 ? (
                <div className="xpics" data-n={Math.min(item.images.length, 6)}>
                  {item.images.slice(0, 6).map((image, i) => (
                    <figure key={image.url + i}>
                      <Media media={image} sizes="(min-width: 900px) 20vw, 45vw" />
                    </figure>
                  ))}
                </div>
              ) : null}
            </div>
          ),
        }))}
      />
    </Band>
  )
}
