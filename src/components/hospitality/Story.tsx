import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import { RichText } from '@/components/ui/RichText'
import type { HotelPageData } from '@/lib/pages/hotel'

import { HOTEL_LABELS } from './labels'

/** "Why CEMS entered hospitality": story, "Our aim" and a mosaic of up to three photos. */
export function Story({ data }: { data: NonNullable<HotelPageData['story']> }) {
  const { section, body, aim } = data
  const photos = section.images.slice(0, 3)
  return (
    <Band aria-labelledby="story-h" id="story">
      <div className="welcome">
        <Reveal className="welcome__text">
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          {section.heading ? <h2 id="story-h">{section.heading}</h2> : null}
          <RichText className="welcome__body" data={body} />
          {aim ? (
            <div className="vision">
              <b>{HOTEL_LABELS.ourAim}</b>
              <span>{aim}</span>
            </div>
          ) : null}
        </Reveal>
        {photos.length > 0 ? (
          <div className="mosaic" data-n={photos.length}>
            {photos.map(({ image }, i) => (
              <figure key={image.url + i}>
                <Media
                  media={image}
                  sizes={
                    i === 0
                      ? '(min-width: 900px) 26vw, 56vw'
                      : '(min-width: 900px) 17vw, 34vw'
                  }
                />
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </Band>
  )
}
