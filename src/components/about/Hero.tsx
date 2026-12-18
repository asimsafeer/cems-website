import Image from 'next/image'

import { CounterFigure } from '@/components/ui/CounterFigure'
import { Media } from '@/components/ui/Media'
import { Orbit } from '@/components/ui/Orbit'
import { Breadcrumb } from '@/components/ui/primitives'
import type { AboutData } from '@/lib/pages/about'

export function AboutHero({
  data,
  crumbs,
}: {
  data: AboutData
  crumbs: { label: string; href?: string }[]
}) {
  const { hero } = data
  return (
    <header className="band band--dark about-hero">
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
                  <CounterFigure label={figure.label} suffix={figure.suffix} value={figure.value} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <Orbit
          hub={<Image alt="" height={240} src="/brand/cems-gear.png" width={237} />}
          items={data.businesses.items.map((business) => ({
            id: business.slug,
            label: business.name,
            href: `#biz-${business.slug}`,
            node: <Media decorative media={business.logoOnDark} sizes="60px" />,
          }))}
          label="Our businesses"
        />
      </div>
    </header>
  )
}
