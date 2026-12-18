import { Head } from '@/components/business/Head'
import { Gear } from '@/components/ui/Gear'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import type { HotelPageData } from '@/lib/pages/hotel'

/** The head of CEMS Hospitality and a team photo. The gear is decoration, not a control. */
export function HotelTeam({ data }: { data: NonNullable<HotelPageData['team']> }) {
  const { section, head, photo } = data
  return (
    <Band aria-labelledby="team-h" id="team" tone="grey">
      <Head id="team-h" section={section} />
      <div className="hteam">
        {head ? (
          <article className="tc">
            <div className="tc__av">
              {head.photo ? (
                <Media media={head.photo} sizes="112px" />
              ) : (
                <Gear initials={head.initials} teeth={16} />
              )}
            </div>
            <div>
              {head.title ? <div className="role">{head.title}</div> : null}
              <h3>{head.name}</h3>
              {head.bio ? <p>{head.bio}</p> : null}
            </div>
          </article>
        ) : null}
        {photo ? (
          <figure className="tphoto">
            <Media media={photo.media} sizes="(min-width: 900px) 55vw, 90vw" />
            {photo.caption ? <figcaption>{photo.caption}</figcaption> : null}
          </figure>
        ) : null}
      </div>
    </Band>
  )
}
