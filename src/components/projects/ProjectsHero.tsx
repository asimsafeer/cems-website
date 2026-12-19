import Link from 'next/link'

import { CounterFigure } from '@/components/ui/CounterFigure'
import { Media } from '@/components/ui/Media'
import { Breadcrumb, Button, type Crumb, Eyebrow } from '@/components/ui/primitives'
import type { ProjectsPageData } from '@/lib/pages/projects'

import { sharedNote } from './labels'

/** Dark top band: heading, intro, two buttons, figures from the CMS, and the portfolio panel. */
export function ProjectsHero({ data, crumbs }: { data: ProjectsPageData; crumbs: Crumb[] }) {
  const { hero, portfolio } = data
  const drawn = portfolio.segments.filter((segment) => segment.primary > 0)
  return (
    <header className="band band--dark proj-hero" id="top">
      <div className="wrap proj-hero__grid">
        <div>
          <Breadcrumb items={crumbs} />
          <h1>
            {hero.title}
            {hero.titleAccent ? <span> {hero.titleAccent}</span> : null}
          </h1>
          {hero.lead ? <p className="lead">{hero.lead}</p> : null}
          {hero.primary || hero.secondary ? (
            <div className="proj-hero__buttons">
              {hero.primary ? <Button href={hero.primary.href}>{hero.primary.label}</Button> : null}
              {hero.secondary ? (
                <Button href={hero.secondary.href} variant="ghost">
                  {hero.secondary.label}
                </Button>
              ) : null}
            </div>
          ) : null}
          {hero.figures.length > 0 ? (
            <ul className="figs proj-hero__figs">
              {hero.figures.map((figure) => (
                <li key={figure.key}>
                  <CounterFigure label={figure.label} suffix={figure.suffix} value={figure.value} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {portfolio.total > 0 ? (
          <div className="proj-panel">
            {portfolio.eyebrow ? <Eyebrow>{portfolio.eyebrow}</Eyebrow> : null}
            <p className="proj-panel__total">
              <b>{portfolio.total}</b>
              {portfolio.totalLabel ? <span>{portfolio.totalLabel}</span> : null}
            </p>
            <div aria-hidden="true" className="proj-panel__bar">
              {drawn.map((segment) => (
                <i
                  key={segment.business.key}
                  data-biz={segment.business.key}
                  style={{ flexGrow: segment.primary }}
                />
              ))}
            </div>
            <ul className="proj-panel__key">
              {portfolio.segments.map((segment) => (
                <li key={segment.business.key}>
                  <Link data-biz={segment.business.key} href={segment.href}>
                    <Media decorative media={segment.business.logoOnDark} sizes="30px" />
                    <span>{segment.business.name}</span>
                    <b>{segment.tagged}</b>
                    <span className="sr-only">
                      {' '}
                      {segment.tagged === 1 ? 'project' : 'projects'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {portfolio.shared > 0 ? (
              <p className="proj-panel__note">{sharedNote(portfolio.shared)}</p>
            ) : null}
            {portfolio.note ? <p className="proj-panel__note">{portfolio.note}</p> : null}
          </div>
        ) : null}
      </div>
    </header>
  )
}
