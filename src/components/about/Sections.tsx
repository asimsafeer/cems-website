import Link from 'next/link'

import { Icon } from '@/components/ui/Icon'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import { DistrictMap } from '@/components/map/DistrictMap'
import type { AboutData } from '@/lib/pages/about'
import type { SectionView } from '@/lib/pages/shared'

import { SdgSelector } from './SdgSelector'
import { Timeline } from './Timeline'

function Head({ section, id }: { section: SectionView; id: string }) {
  if (!section.heading) return null
  return (
    <div className="shead">
      <div>
        {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
        <h2 id={id}>{section.heading}</h2>
      </div>
      {section.lead ? <p className="lead">{section.lead}</p> : null}
    </div>
  )
}

export function Story({ data }: { data: AboutData['who'] }) {
  if (!data.heading) return null
  return (
    <Band aria-labelledby="story-h" id="story">
      <div className="two">
        <div>
          <h2 id="story-h">{data.heading}</h2>
          {data.intro ? <p className="intro">{data.intro}</p> : null}
          {data.paragraphs.map((text) => (
            <p key={text} className="lead">
              {text}
            </p>
          ))}
        </div>
        <div className="vms">
          {data.vision ? (
            <div className="vm">
              {data.visionHeading ? <h3>{data.visionHeading}</h3> : null}
              <p>{data.vision}</p>
            </div>
          ) : null}
          {data.mission.length > 0 ? (
            <div className="vm">
              {data.missionHeading ? <h3>{data.missionHeading}</h3> : null}
              {data.missionIntro ? <p>{data.missionIntro}</p> : null}
              <ul className="mlist">
                {data.mission.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </Band>
  )
}

export function Values({ data }: { data: AboutData['values'] }) {
  if (data.items.length === 0) return null
  return (
    <Band aria-labelledby="values-h" id="values" tone="grey">
      <Head id="values-h" section={data.section} />
      <ul className="vgrid" data-count={data.items.length}>
        {data.items.map((value) => (
          <li key={value.title} className="val">
            <Icon className="val__icon" name={value.icon} set="value" />
            <h3>{value.title}</h3>
            <p>{value.text}</p>
            {value.example ? <p className="val__proof">{value.example}</p> : null}
          </li>
        ))}
      </ul>
    </Band>
  )
}

export function Businesses({ data }: { data: AboutData['businesses'] }) {
  if (data.items.length === 0) return null
  return (
    <Band aria-labelledby="businesses-h" id="businesses" tone="dark">
      <Head id="businesses-h" section={data.section} />
      <ul className="bgrid bgrid--about">
        {data.items.map((business) => (
          <Reveal key={business.id} as="li">
            <article className="bcard2" id={`biz-${business.slug}`}>
              <Media decorative media={business.logoOnDark} sizes="72px" />
              <h3>{business.name}</h3>
              {business.aboutDescription ? <p>{business.aboutDescription}</p> : null}
              <Link className="bcard2__go" href={business.href}>
                Explore →
              </Link>
            </article>
          </Reveal>
        ))}
      </ul>
    </Band>
  )
}

export function Journey({ data }: { data: AboutData['journey'] }) {
  return (
    <Band aria-labelledby="journey-h" id="journey">
      <Head id="journey-h" section={data.section} />
      <Timeline items={data.items} label={data.section.heading || 'Company milestones'} />
    </Band>
  )
}

export function Outreach({ data }: { data: AboutData['outreach'] }) {
  return (
    <Band aria-labelledby="outreach-h" id="outreach" tone="grey">
      <Head id="outreach-h" section={data.section} />
      <DistrictMap
        districts={data.map.districts}
        groups={data.map.groups}
        label={data.section.heading || 'Map of our outreach'}
        locations={data.map.locations}
      />
    </Band>
  )
}

export function Impact({ data }: { data: AboutData['impact'] }) {
  return (
    <Band aria-labelledby="impact-h" id="impact" tone="dark">
      <Head id="impact-h" section={data.section} />
      {data.figures.length > 0 ? (
        <ul className="imp">
          {data.figures.map((figure) => (
            <li key={figure.key}>
              <div className="fig__value">
                {figure.value}
                {figure.suffix ? <i className="fig__suffix">{figure.suffix}</i> : null}
              </div>
              <div className="fig__label">{figure.label}</div>
              {figure.business ? <div className="imp__tag">{figure.business.shortName}</div> : null}
            </li>
          ))}
        </ul>
      ) : null}
      <SdgSelector contributions={data.contributions} initial={data.defaultSdg} />
    </Band>
  )
}
