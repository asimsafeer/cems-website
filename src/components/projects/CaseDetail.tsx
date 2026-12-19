import Link from 'next/link'

import { Media } from '@/components/ui/Media'
import { Band, Breadcrumb, type Crumb } from '@/components/ui/primitives'
import { RichText } from '@/components/ui/RichText'
import type { CaseDetailData } from '@/lib/pages/projects'

import { CaseFigures, CaseVisual } from './CasesSection'
import { PROJECT_LABELS } from './labels'

/** One story: picture or tiles, facts, introduction, numbers, the stages in order, links and neighbours. */
export function CaseDetail({ data, crumbs }: { data: CaseDetailData; crumbs: Crumb[] }) {
  return (
    <>
      <header className="band band--dark pd-hero">
        <div className="wrap case-hero">
          <div>
            <Breadcrumb items={crumbs} />
            {data.business ? (
              <p className="case__biz">
                <Media decorative media={data.business.logoOnDark} sizes="30px" />
                <Link href={data.business.href}>{data.business.name}</Link>
              </p>
            ) : null}
            <h1>{data.title}</h1>
            {data.facts.length > 0 ? (
              <dl className="case__facts">
                {data.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
          <CaseVisual item={data} priority />
        </div>
      </header>

      <Band className="pd">
        <div className="case-detail">
          <RichText className="case__intro" data={data.intro} />
          <CaseFigures figures={data.figures} />

          {data.stages.length > 0 ? (
            <ol className="case-stages">
              {data.stages.map((stage) => (
                <li key={stage.label}>
                  <h2>{stage.label}</h2>
                  <p>{stage.text}</p>
                </li>
              ))}
            </ol>
          ) : null}

          <p className="case__links">
            {data.project ? (
              <Link className="btn" href={`/projects/${data.project.slug}`}>
                {data.project.title}
              </Link>
            ) : null}
            <Link className="btn btn--ghost" href={data.projectsHref}>
              {PROJECT_LABELS.seeAll} {data.projectsLabel} {PROJECT_LABELS.projects}
            </Link>
            {data.business ? (
              <Link className="btn btn--ghost" href={data.business.href}>
                {PROJECT_LABELS.visit} {data.business.name}
              </Link>
            ) : null}
          </p>
        </div>
      </Band>

      {data.previous || data.next ? (
        <nav aria-label={PROJECT_LABELS.caseTabs} className="band band--grey case-nav">
          <div className="wrap case-nav__in">
            {data.previous ? (
              <Link href={`/case-studies/${data.previous.slug}`} rel="prev">
                <small>{PROJECT_LABELS.previousCase}</small>
                <span>{data.previous.tabLabel}</span>
              </Link>
            ) : (
              <span />
            )}
            {data.next ? (
              <Link href={`/case-studies/${data.next.slug}`} rel="next">
                <small>{PROJECT_LABELS.nextCase}</small>
                <span>{data.next.tabLabel}</span>
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </>
  )
}
