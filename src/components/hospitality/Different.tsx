import { Icon } from '@/components/ui/Icon'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import { Head } from '@/components/business/Head'
import type { HotelPageData } from '@/lib/pages/hotel'

/** "What makes Florid different": a captioned photo and the reasons as cards (icons by key). */
export function Different({ data }: { data: NonNullable<HotelPageData['different']> }) {
  const { section, items } = data
  const photo = section.images[0]
  return (
    <Band aria-labelledby="different-h" id="different" tone="grey">
      <Head id="different-h" section={section} />
      <div className={photo ? 'diff' : 'diff diff--solo'}>
        {photo ? (
          <figure className="diff__photo">
            <Media media={photo.image} sizes="(min-width: 900px) 45vw, 90vw" />
            {photo.caption ? <figcaption>{photo.caption}</figcaption> : null}
          </figure>
        ) : null}
        <ul className="dgrid">
          {items.map((item) => (
            <li key={item.title}>
              <Reveal className="dc">
                <Icon className="dc__icon" name={item.icon} set="hospitality" />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  )
}
