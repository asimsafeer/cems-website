import Link from 'next/link'
import type { ReactNode } from 'react'

import { CounterFigure } from '@/components/ui/CounterFigure'
import { Band } from '@/components/ui/primitives'
import type { BusinessPageData, FlagCard } from '@/lib/pages/business'

import { FlagBars } from './FlagBars'
import { Head } from './Head'
import { LABELS } from './labels'

function Card({ card }: { card: FlagCard }) {
  return (
    <article className="flagcard">
      {card.meta.length > 0 ? <p className="flagcard__meta">{card.meta.join(' · ')}</p> : null}
      <h3>{card.title}</h3>
      {card.figure ? (
        <div className="flagcard__fig">
          <span className="fig__value">
            {card.figure.value}
            {card.figure.suffix ? <i className="fig__suffix">{card.figure.suffix}</i> : null}
          </span>
          {card.figure.label ? <span className="fig__label">{card.figure.label}</span> : null}
        </div>
      ) : null}
      {card.description ? <p>{card.description}</p> : null}
      {card.points.length > 0 ? (
        <details className="flagcard__more">
          <summary>{LABELS.sitesAndScope}</summary>
          <ul className="tick">
            {card.points.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </details>
      ) : null}
      {card.href ? (
        <Link className="flagcard__go" href={card.href}>
          {LABELS.viewProject} →
        </Link>
      ) : null}
    </article>
  )
}

/**
 * Headline card (four numbers and a bar chart) and up to four flagship cards. On O&M the contract
 * timeline goes under the numbers, passed in as `children`.
 */
export function Flagship({ data, children }: { data: BusinessPageData; children?: ReactNode }) {
  const flagship = data.flagship
  if (!flagship) return null
  const hasHead = flagship.title || flagship.lead || flagship.figures.length || flagship.bars.length
  return (
    <Band aria-labelledby="flagship-h" id="flagship" tone="grey">
      <Head id="flagship-h" section={flagship.section} />
      {hasHead ? (
        <div className="fhead">
          <div className="fhead__copy">
            {flagship.eyebrow && flagship.eyebrow !== flagship.section.eyebrow ? (
              <span className="eyebrow">{flagship.eyebrow}</span>
            ) : null}
            {flagship.title ? <h3>{flagship.title}</h3> : null}
            {flagship.lead ? <p>{flagship.lead}</p> : null}
            {flagship.figures.length > 0 ? (
              <ul className="fnums">
                {flagship.figures.map((figure) => (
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
          {flagship.bars.length > 0 ? (
            <FlagBars
              bars={flagship.bars}
              decimals={flagship.decimals}
              heading={flagship.barsHeading}
              hint={flagship.barsHint}
              unit={flagship.unit}
            />
          ) : null}
        </div>
      ) : null}
      {children}
      {flagship.cards.length > 0 ? (
        <div className="fgrid">
          {flagship.cards.map((card) => (
            <Card key={card.key} card={card} />
          ))}
        </div>
      ) : null}
      {flagship.viewAll.label ? (
        <p className="fview">
          <Link className="btn btn--ghost" href={flagship.viewAll.href}>
            {flagship.viewAll.label}
          </Link>
        </p>
      ) : null}
    </Band>
  )
}
