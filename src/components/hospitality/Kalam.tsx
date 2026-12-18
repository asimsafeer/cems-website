import { Head } from '@/components/business/Head'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { Carousel } from '@/components/ui/Carousel'
import type { HotelPageData } from '@/lib/pages/hotel'

import { Distances } from './Distances'
import { HOTEL_LABELS } from './labels'

/** Kalam places as a snap strip with arrows, then the distances from the hotel. */
export function Kalam({ data }: { data: NonNullable<HotelPageData['kalam']> }) {
  return (
    <Band aria-labelledby="kalam-h" className="kalam" id="kalam">
      <Head id="kalam-h" section={data.section} />
      {data.places.length > 0 ? (
        <div className="kstrip">
          <Carousel
            label={HOTEL_LABELS.kalamPlaces}
            slides={data.places.map((place) => (
              <figure key={place.key}>
                <Media media={place.image} sizes="(min-width: 900px) 290px, 70vw" />
                <figcaption>
                  {place.name}
                  {place.description ? <span>{place.description}</span> : null}
                </figcaption>
              </figure>
            ))}
          />
        </div>
      ) : null}
      {data.distances.length > 0 ? (
        <Distances
          heading={data.heading}
          intro={data.intro}
          note={data.note}
          rows={data.distances}
          source={data.source}
        />
      ) : null}
    </Band>
  )
}
