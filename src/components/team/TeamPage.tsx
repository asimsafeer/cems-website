import { CounterFigure } from '@/components/ui/CounterFigure'
import { Breadcrumb, Button, SectionHead } from '@/components/ui/primitives'
import type { TeamData, TeamMember, TeamUnit } from '@/lib/pages/team'
import { UNIT_ICONS } from '@/lib/gear'

import { GearAvatar, UnitMark, unitBadge } from './Avatar'
import { Crowd } from './Crowd'
import { EveryoneDots } from './EveryoneDots'
import { FlipCard } from './FlipCard'
import { TEAM_LABELS as L } from './labels'
import { Organogram } from './Organogram'
import { TeamProvider } from './TeamContext'

function LeaderCard({
  person,
  role,
  back,
  large,
}: {
  person: TeamMember
  role: string
  back: string
  large?: boolean
}) {
  return (
    <FlipCard
      back={
        <>
          <div className="team-role">{role}</div>
          <p className="name">{person.name}</p>
          <p>{back}</p>
        </>
      }
      front={
        <>
          <span className="face__av">
            <GearAvatar color="#EA7622" lead photo={person.photo} />
          </span>
          <div>
            <div className="team-role">{role}</div>
            <h3>{person.name}</h3>
          </div>
        </>
      }
      large={large}
      name={person.name}
      role={role}
    />
  )
}

function HeadCard({ unit }: { unit: TeamUnit }) {
  const head = unit.head
  if (!head) return null
  const role = unit.headTitle || `${L.headOf} ${unit.name}`
  const hasIcon = Boolean(UNIT_ICONS[unit.slug])
  return (
    <FlipCard
      back={
        <>
          {unit.logo || hasIcon ? (
            <span className="back__mark">
              <UnitMark unit={unit} />
            </span>
          ) : null}
          <div className="team-role">{unit.name}</div>
          {unit.description ? <p>{unit.description}</p> : null}
        </>
      }
      front={
        <>
          <span className="face__av">
            <GearAvatar badge={unitBadge(unit)} color={unit.color} photo={head.photo} />
          </span>
          <div>
            <div className="team-role">{role}</div>
            <h3>{head.name}</h3>
          </div>
        </>
      }
      name={head.name}
      role={role}
    />
  )
}

export function TeamPage({ data }: { data: TeamData }) {
  const { hero, units, director, ceo } = data
  const crumbs = [{ label: L.breadcrumbHome, href: '/' }, { label: hero.title || 'Our team' }]
  const heads = units.filter((u) => u.head)
  const first = units[0]?.slug ?? ''

  return (
    <TeamProvider first={first}>
      <header className="band band--dark team-hero">
        <div className="wrap hgrid">
          <div>
            <Breadcrumb items={crumbs} />
            <h1>
              {hero.title}
              {hero.titleAccent ? <span>{hero.titleAccent}</span> : null}
            </h1>
            {hero.lead ? <p className="lead">{hero.lead}</p> : null}
            {hero.figures.length > 0 ? (
              <ul className="kfig">
                {hero.figures.map((figure) => (
                  <li key={figure.key}>
                    <CounterFigure
                      label={figure.label}
                      suffix={figure.suffix}
                      value={figure.value}
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <Crowd ceo={ceo} director={director} units={units} />
        </div>
      </header>

      <section aria-labelledby="leadership-h" className="band" id="leadership">
        <div className="wrap">
          <SectionHead
            eyebrow={data.leadership.eyebrow}
            id="leadership-h"
            lead={data.leadership.lead}
            title={data.leadership.heading || 'Leadership'}
          />
          {director || ceo ? (
            <div className="top2">
              {director ? (
                <LeaderCard back={L.directorBack} large person={director} role={L.director} />
              ) : null}
              {ceo ? <LeaderCard back={L.ceoBack} large person={ceo} role={L.ceo} /> : null}
            </div>
          ) : null}
          {heads.length > 0 ? (
            <div className="heads">
              {heads.map((unit) => (
                <HeadCard key={unit.slug} unit={unit} />
              ))}
            </div>
          ) : null}
          {!director && !ceo && heads.length === 0 ? (
            <p className="team-empty">{L.noUnits}</p>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="organogram-h" className="band band--dark" id="organogram">
        <div className="wrap">
          <SectionHead
            eyebrow={data.organogram.eyebrow}
            id="organogram-h"
            lead={data.organogram.lead}
            title={data.organogram.heading || 'How we are organised'}
          />
          <Organogram ceo={ceo} director={director} units={units} />
        </div>
      </section>

      <section aria-labelledby="everyone-h" className="band band--grey" id="everyone">
        <div className="wrap">
          <SectionHead
            eyebrow={data.everyone.eyebrow}
            id="everyone-h"
            lead={data.everyone.lead}
            title={data.everyone.heading || 'Everyone at CEMS'}
          />
          <EveryoneDots
            ceo={ceo}
            director={director}
            dots={data.totals.dots}
            total={data.totals.total}
            units={units}
          />
        </div>
      </section>

      {data.join.heading && data.join.button ? (
        <section className="band band--orange" id="join">
          <div className="wrap cta-band">
            <div>
              <h2>{data.join.heading}</h2>
              {data.join.text ? <p className="lead">{data.join.text}</p> : null}
            </div>
            <div className="cta-band__actions">
              <Button href={data.join.button.href} variant="dark">
                {data.join.button.label}
              </Button>
            </div>
          </div>
        </section>
      ) : null}
    </TeamProvider>
  )
}
