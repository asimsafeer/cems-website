import Link from 'next/link'

import { SdgSelector } from '@/components/about/SdgSelector'
import { Timeline } from '@/components/about/Timeline'
import { CounterFigure } from '@/components/ui/CounterFigure'
import { Gear } from '@/components/ui/Gear'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import type { BusinessPageData, OtherBusiness, PersonView } from '@/lib/pages/business'
import type { SectionView } from '@/lib/pages/shared'

import { Head } from './Head'

export function Journey({ data }: { data: BusinessPageData }) {
  const journey = data.journey
  if (!journey) return null
  return (
    <Band aria-labelledby="journey-h" id="journey" tone="grey">
      <Head id="journey-h" section={journey.section} />
      <Timeline
        items={journey.items}
        label={journey.section.heading || `${data.name} milestones`}
      />
    </Band>
  )
}

export function Impact({ data }: { data: BusinessPageData }) {
  const impact = data.impact
  if (!impact) return null
  return (
    <Band aria-labelledby="impact-h" id="impact" tone="dark">
      <Head id="impact-h" section={impact.section} />
      {impact.figures.length > 0 ? (
        <ul className="imp">
          {impact.figures.map((figure) => (
            <li key={figure.key}>
              <CounterFigure label={figure.label} suffix={figure.suffix} value={figure.value} />
            </li>
          ))}
        </ul>
      ) : null}
      <SdgSelector contributions={impact.contributions} initial={null} />
    </Band>
  )
}

function Person({ person, large }: { person: PersonView; large?: boolean }) {
  return (
    <article className={large ? 'person person--head' : 'person'}>
      <div className="person__avatar">
        {person.photo ? (
          <Media media={person.photo} sizes={large ? '160px' : '96px'} />
        ) : (
          <Gear initials={person.initials} teeth={large ? 16 : 12} />
        )}
      </div>
      <div>
        <h3>{person.name}</h3>
        {person.title ? <p className="person__title">{person.title}</p> : null}
        {person.bio ? <p className="person__bio">{person.bio}</p> : null}
      </div>
    </article>
  )
}

/** The head of the business on a dark card with the logo as a badge, and the others beside it. */
export function Team({ data }: { data: BusinessPageData }) {
  const team = data.team
  if (!team) return null
  return (
    <Band aria-labelledby="team-h" id="team">
      <Head id="team-h" section={team.section} />
      <div className="tgrid">
        {team.head ? (
          <Reveal className="tgrid__head">
            <div className="person-wrap">
              <Person large person={team.head} />
              <div className="person__badge">
                <Media decorative media={data.logoOnDark} sizes="56px" />
              </div>
            </div>
          </Reveal>
        ) : null}
        {team.members.map((member) => (
          <Reveal key={member.id}>
            <Person person={member} />
          </Reveal>
        ))}
      </div>
    </Band>
  )
}

/** The other businesses, from the businesses list. The text is the menu subtitle, which is neutral. */
export function Others({ data }: { data: BusinessPageData }) {
  return <OthersBand items={data.others.items} section={data.others.section} />
}

export function OthersBand({
  section,
  items,
}: {
  section: SectionView
  items: OtherBusiness[]
}) {
  if (items.length === 0) return null
  return (
    <Band aria-labelledby="others-h" id="others" tone="dark">
      <Head id="others-h" section={section} />
      <ul className="ogrid">
        {items.map((business) => (
          <li key={business.id}>
            <Link className="oc" href={business.href}>
              <Media decorative media={business.logoOnDark} sizes="80px" />
              <div>
                <b>{business.name}</b>
                {business.subtitle ? <span>{business.subtitle}</span> : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Band>
  )
}
