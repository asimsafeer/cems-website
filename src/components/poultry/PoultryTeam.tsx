import { Head } from '@/components/business/Head'
import { Gear } from '@/components/ui/Gear'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import type { PoultryPageData } from '@/lib/pages/poultry'

/** Head of CEMS Poultry and a team-size card. The gear is decoration, not a control. */
export function PoultryTeam({ data }: { data: NonNullable<PoultryPageData['team']> }) {
  const { section, head, group } = data
  return (
    <Band aria-labelledby="team-h" id="team" tone="grey">
      <Head id="team-h" section={section} />
      <div className="pteam">
        {head ? (
          <article className="ptc">
            <div className="ptc__av">
              {head.photo ? (
                <Media media={head.photo} sizes="88px" />
              ) : (
                <Gear initials={head.initials} teeth={16} />
              )}
            </div>
            <div>
              <b>{head.name}</b>
              {head.title ? <span>{head.title}</span> : null}
              {head.bio ? <p>{head.bio}</p> : null}
            </div>
          </article>
        ) : null}
        {group ? (
          <article className="ptc">
            <div className="ptc__av">
              <Gear teeth={12} />
            </div>
            <div>
              <b>{group.title}</b>
              {group.role ? <span>{group.role}</span> : null}
              {group.text ? <p>{group.text}</p> : null}
            </div>
          </article>
        ) : null}
      </div>
    </Band>
  )
}
