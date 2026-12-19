import Link from 'next/link'

import { type ProjectListItem, yearText } from '@/lib/project-filters'

import { PROJECT_LABELS } from './labels'

export type ProjectLabels = {
  businessNames: Record<string, string>
  sectorLabels: Record<string, string>
}

/** The link to a project. `index` lets "Show more" move focus to the first new result. */
function ProjectLink({ item, index }: { item: ProjectListItem; index?: number }) {
  return (
    <Link
      className="pcard__link"
      data-result-index={index}
      href={`/projects/${item.slug}`}
      prefetch={false}
    >
      {item.title}
    </Link>
  )
}

/** One project as a card. The whole card is the title link (stretched with CSS); no heading sits inside a button. */
export function ProjectCard({
  item,
  labels,
  index,
}: {
  item: ProjectListItem
  labels: ProjectLabels
  index?: number
}) {
  const meta = [item.client, item.place, yearText(item)].filter(Boolean)
  const sector = item.sector ? labels.sectorLabels[item.sector] : ''
  return (
    <li className="pcard">
      <div className="pcard__tags">
        {item.businessKeys.map((key) => (
          <span key={key} className="ptag" data-biz={key}>
            {labels.businessNames[key] ?? key}
          </span>
        ))}
        {item.flagship ? <span className="ptag ptag--flag">{PROJECT_LABELS.flagship}</span> : null}
      </div>
      <ProjectLink index={index} item={item} />
      {meta.length > 0 ? <p className="pcard__meta">{meta.join(' · ')}</p> : null}
      {sector ? <p className="pcard__sector">{sector}</p> : null}
      {item.figure ? <p className="pcard__fig">{item.figure}</p> : null}
    </li>
  )
}

/** One project as a table row; the title is a real link and covers the row. */
export function ProjectRow({
  item,
  labels,
  index,
}: {
  item: ProjectListItem
  labels: ProjectLabels
  index?: number
}) {
  return (
    <tr className="prow">
      <th className="prow__title" scope="row">
        <ProjectLink index={index} item={item} />
        {item.flagship ? <span className="ptag ptag--flag">{PROJECT_LABELS.flagship}</span> : null}
      </th>
      <td>{item.businessKeys.map((key) => labels.businessNames[key] ?? key).join(', ')}</td>
      <td className="col-560">{item.client}</td>
      <td className="col-900">{item.place}</td>
      <td>{yearText(item)}</td>
      <td className="col-900">{item.sector ? labels.sectorLabels[item.sector] : ''}</td>
    </tr>
  )
}

export function ProjectTable({
  items,
  labels,
  firstIndex = 0,
}: {
  items: ProjectListItem[]
  labels: ProjectLabels
  firstIndex?: number
}) {
  const c = PROJECT_LABELS.columns
  return (
    <div className="ptable">
      <table>
        <caption className="sr-only">{PROJECT_LABELS.tableCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{c.project}</th>
            <th scope="col">{c.business}</th>
            <th className="col-560" scope="col">
              {c.client}
            </th>
            <th className="col-900" scope="col">
              {c.place}
            </th>
            <th scope="col">{c.year}</th>
            <th className="col-900" scope="col">
              {c.sector}
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <ProjectRow key={item.id} index={firstIndex + i} item={item} labels={labels} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ProjectGrid({
  items,
  labels,
  firstIndex = 0,
}: {
  items: ProjectListItem[]
  labels: ProjectLabels
  firstIndex?: number
}) {
  return (
    <ul className="pgrid">
      {items.map((item, i) => (
        <ProjectCard key={item.id} index={firstIndex + i} item={item} labels={labels} />
      ))}
    </ul>
  )
}
