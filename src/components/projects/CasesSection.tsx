import Link from 'next/link'

import { Head } from '@/components/home/Head'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { RichText } from '@/components/ui/RichText'
import { Tabs } from '@/components/ui/Tabs'
import type { CaseSummary, ProjectsPageData } from '@/lib/pages/projects'

import { FacilityTiles } from './FacilityTiles'
import { PROJECT_LABELS } from './labels'

/** The picture of a story: its photo, or the tile illustration, or nothing. */
export function CaseVisual({ item, priority = false }: { item: CaseSummary; priority?: boolean }) {
  if (item.image) {
    return (
      <div className="case__visual">
        <Media
          className="case__img"
          media={item.image}
          priority={priority}
          sizes="(width <= 900px) 100vw, 520px"
        />
      </div>
    )
  }
  if (item.tiles.length > 0) {
    return (
      <div className="case__visual case__visual--tiles">
        <FacilityTiles groups={item.tiles} />
      </div>
    )
  }
  return null
}

export function CaseFigures({ figures }: { figures: CaseSummary['figures'] }) {
  if (figures.length === 0) return null
  return (
    <ul className="case__nums">
      {figures.map((figure) => (
        <li key={`${figure.value}${figure.label}`}>
          <b>
            {figure.value}
            {figure.suffix ? <i>{figure.suffix}</i> : null}
          </b>
          <span>{figure.label}</span>
        </li>
      ))}
    </ul>
  )
}

function CasePanel({ item }: { item: CaseSummary }) {
  return (
    <article className="case">
      <CaseVisual item={item} />
      <div className="case__body">
        {item.business ? <p className="case__biz">{item.business.name}</p> : null}
        <h3>{item.title}</h3>
        {item.facts.length > 0 ? (
          <dl className="case__facts">
            {item.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <RichText className="case__intro" data={item.intro} />
        <CaseFigures figures={item.figures} />
        <p className="case__links">
          <Link className="btn" href={`/case-studies/${item.slug}`}>
            {PROJECT_LABELS.readFullStory}
          </Link>
          <Link className="btn btn--ghost" href={item.projectsHref}>
            {PROJECT_LABELS.seeAll} {item.projectsLabel} {PROJECT_LABELS.projects}
          </Link>
          {item.business ? (
            <Link className="btn btn--ghost" href={item.business.href}>
              {PROJECT_LABELS.visit} {item.business.name}
            </Link>
          ) : null}
        </p>
      </div>
    </article>
  )
}

/** The stories as keyboard-complete tabs (arrows, Home, End). With none, nothing is drawn. */
export function CasesSection({ data }: { data: ProjectsPageData['cases'] }) {
  if (data.items.length === 0) return null
  return (
    <Band id="cases" tone="grey">
      <Head section={data.section} />
      <Tabs
        className="case-tabs"
        label={PROJECT_LABELS.caseTabs}
        tabs={data.items.map((item) => ({
          id: item.slug,
          label: item.tabLabel,
          content: <CasePanel item={item} />,
        }))}
      />
    </Band>
  )
}
