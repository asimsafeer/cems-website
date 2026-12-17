import Link from 'next/link'

import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import { RichText } from '@/components/ui/RichText'
import type { HotelPageData } from '@/lib/pages/hotel'

import { HOTEL_LABELS as L } from './labels'

/** The hotel's own solar power: photo, the editor's text and ticks, and a real link to Energy. */
export function Solar({ data }: { data: NonNullable<HotelPageData['power']> }) {
  return (
    <Band aria-labelledby="power-h" id="power">
      <div className="power">
        {data.image ? (
          <figure className="power__photo">
            <Media media={data.image.media} sizes="(min-width: 900px) 55vw, 90vw" />
            {data.image.caption ? <figcaption>{data.image.caption}</figcaption> : null}
          </figure>
        ) : null}
        <Reveal>
          {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
          <h2 id="power-h">{data.heading}</h2>
          <RichText className="power__text" data={data.text} />
          <Link className="tlink" href="/businesses/energy">
            {L.seeEnergy} →
          </Link>
        </Reveal>
      </div>
    </Band>
  )
}
