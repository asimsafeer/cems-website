import { Media } from '@/components/ui/Media'
import { Band, Pill } from '@/components/ui/primitives'
import { Reveal } from '@/components/ui/Reveal'
import { Icon } from '@/components/ui/Icon'
import { KIND_ICON_SET } from '@/icons/registry'
import type { BusinessPageData } from '@/lib/pages/business'

import { LABELS } from './labels'

/** Who we are, who we work for. The partner pills show a logo only where a client has permission. */
export function Overview({ data }: { data: BusinessPageData }) {
  const overview = data.overview
  if (!overview) return null
  const set = KIND_ICON_SET[data.kind]
  return (
    <Band aria-labelledby="overview-h" id="overview">
      <div className="two">
        <Reveal>
          {overview.section.eyebrow ? (
            <span className="eyebrow">{overview.section.eyebrow}</span>
          ) : null}
          {overview.section.heading ? <h2 id="overview-h">{overview.section.heading}</h2> : null}
          {overview.intro ? <p className="intro">{overview.intro}</p> : null}
          {overview.body.map((paragraph) => (
            <p key={paragraph} className="biz-body">
              {paragraph}
            </p>
          ))}
          {overview.partners.length > 0 ? (
            <ul aria-label={LABELS.clients} className="partners">
              {overview.partners.map((partner) => (
                <li key={partner.name}>
                  {partner.logo ? (
                    <Media alt={partner.name} media={partner.logo} sizes="120px" />
                  ) : (
                    <Pill>{partner.name}</Pill>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
        </Reveal>
        {overview.serve.length > 0 ? (
          <Reveal>
            <h3>{LABELS.whoWeWorkFor}</h3>
            <ul className="serve">
              {overview.serve.map((card) => (
                <li key={card.title} className="serve__card">
                  {set ? <Icon className="serve__icon" name={card.icon} set={set} /> : null}
                  <h4>{card.title}</h4>
                  <p>{card.text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}
      </div>
    </Band>
  )
}
