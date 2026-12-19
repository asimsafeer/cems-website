import Link from 'next/link'

import { Media } from '@/components/ui/Media'
import { Band, Breadcrumb, type Crumb } from '@/components/ui/primitives'
import { RichText } from '@/components/ui/RichText'
import type { ProjectDetailData } from '@/lib/pages/projects'

import { ProjectDocuments } from './DocumentsSection'
import { PROJECT_LABELS } from './labels'
import { ProjectGrid } from './ProjectCard'

type Fact = { label: string; value: string }

/** A project's own page. Every field that is empty is left out, so the minimum (title, business, sector) still looks finished. */
export function ProjectDetail({ data, crumbs }: { data: ProjectDetailData; crumbs: Crumb[] }) {
  const facts: Fact[] = [
    { label: PROJECT_LABELS.facts.client, value: data.client },
    { label: PROJECT_LABELS.facts.place, value: data.place },
    { label: PROJECT_LABELS.facts.regions, value: data.regions.map((r) => r.label).join(', ') },
    { label: PROJECT_LABELS.facts.year, value: data.yearText },
    { label: PROJECT_LABELS.facts.sector, value: data.sector?.label ?? '' },
  ].filter((fact) => fact.value)

  const hasMain =
    Boolean(data.scope) ||
    data.sites.length > 0 ||
    data.photos.length > 0 ||
    data.documents.length > 0

  return (
    <>
      <header className="band band--dark pd-hero">
        <div className="wrap">
          <Breadcrumb items={crumbs} />
          <div className="pd-hero__tags">
            {data.businesses.map((business) => (
              <Link
                key={business.kind}
                className="ptag"
                data-biz={business.kind}
                href={business.href}
              >
                {business.name}
              </Link>
            ))}
            {data.flagship ? (
              <span className="ptag ptag--flag">{PROJECT_LABELS.flagship}</span>
            ) : null}
          </div>
          <h1>{data.title}</h1>
          {data.figure ? (
            <p className="pd-hero__fig">
              <b>
                {data.figure.value}
                {data.figure.suffix ? <i>{data.figure.suffix}</i> : null}
              </b>
              {data.figure.label ? <span>{data.figure.label}</span> : null}
            </p>
          ) : null}
        </div>
      </header>

      <Band className="pd">
        <div className={hasMain ? 'pd__grid' : 'pd__grid pd__grid--solo'}>
          {hasMain ? (
            <div className="pd__main">
              {data.scope ? <RichText className="pd__scope" data={data.scope} /> : null}

              {data.sites.length > 0 ? (
                <section aria-labelledby="pd-sites" className="pd__block">
                  <h2 id="pd-sites">{PROJECT_LABELS.sitesHeading}</h2>
                  <ul className="pd__sites">
                    {data.sites.map((site) => (
                      <li key={site}>{site}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {data.photos.length > 0 ? (
                <section aria-labelledby="pd-photos" className="pd__block">
                  <h2 id="pd-photos">{PROJECT_LABELS.photosHeading}</h2>
                  <ul className="pd__photos">
                    {data.photos.map((photo, index) => (
                      <li key={`${photo.media.url}-${index}`}>
                        <figure>
                          <Media media={photo.media} sizes="(width <= 900px) 100vw, 560px" />
                          {photo.caption || photo.media.credit ? (
                            <figcaption>
                              {photo.caption}
                              {photo.caption && photo.media.credit ? ' · ' : ''}
                              {photo.media.credit}
                            </figcaption>
                          ) : null}
                        </figure>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <ProjectDocuments docs={data.documents} />
            </div>
          ) : null}

          <aside className="pd__aside">
            {facts.length > 0 ? (
              <dl className="pd__facts">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {data.caseStudy ? (
              <p>
                <Link className="btn" href={`/case-studies/${data.caseStudy.slug}`}>
                  {PROJECT_LABELS.relatedCase}
                </Link>
              </p>
            ) : null}
            <ul className="pd__links">
              {data.explorerLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/projects#explore">{PROJECT_LABELS.back}</Link>
              </li>
            </ul>
          </aside>
        </div>
      </Band>

      {data.others.length > 0 && data.sector ? (
        <Band className="pd-others" tone="grey">
          <h2>
            {PROJECT_LABELS.otherProjects} {data.sector.label.toLowerCase()}
          </h2>
          <ProjectGrid items={data.others} labels={data.labels} />
        </Band>
      ) : null}
    </>
  )
}
