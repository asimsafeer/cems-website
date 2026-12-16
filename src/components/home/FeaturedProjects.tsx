import Link from 'next/link'

import { Media } from '@/components/ui/Media'
import { Band, Button } from '@/components/ui/primitives'
import type { FeaturedProjectView, HomeData } from '@/lib/pages/home'

import { Head } from './Head'

function Card({ project }: { project: FeaturedProjectView }) {
  return (
    <Link className={`fcard fcard--${project.variant}`} href={project.href}>
      {project.variant === 'stat' && project.bigStat ? (
        <span className="fcard__big">
          <b>{project.bigStat.value}</b>
          <span>{project.bigStat.label}</span>
        </span>
      ) : null}
      {project.variant === 'image' ? (
        <span className="fcard__media">
          <Media
            decorative
            media={project.image}
            sizes="(min-width: 1100px) 280px, (min-width: 600px) 45vw, 100vw"
          />
        </span>
      ) : null}
      <span className="fcard__body">
        {project.kicker ? <span className="fcard__kicker">{project.kicker}</span> : null}
        <h3 className="fcard__title">{project.title}</h3>
        {project.text ? <p className="fcard__text">{project.text}</p> : null}
        {project.facts.length > 0 ? (
          <dl className="fcard__facts">
            {project.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.value}</dt>
                <dd>{fact.label}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </span>
    </Link>
  )
}

export function FeaturedProjects({ data }: { data: HomeData['projects'] }) {
  if (data.items.length === 0) return null
  return (
    <Band id="projects">
      <Head section={data.section} />
      <ul className="feat">
        {data.items.map((project) => (
          <li key={project.id}>
            <Card project={project} />
          </li>
        ))}
      </ul>
      {data.button ? (
        <div className="more">
          <Button href={data.button.href} variant="dark">
            {data.button.label}
          </Button>
        </div>
      ) : null}
    </Band>
  )
}
