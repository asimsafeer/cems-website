import { CounterFigure } from '@/components/ui/CounterFigure'
import { Media } from '@/components/ui/Media'
import { Breadcrumb, Button, type Crumb } from '@/components/ui/primitives'
import { KIND_ICON_SET } from '@/icons/registry'
import type { BusinessPageData } from '@/lib/pages/business'

import { ServiceOrbit } from './ServiceOrbit'

/** Top of a business page: breadcrumb, mark, two-line heading, intro, two buttons, four figures, orbit. */
export function BusinessHero({ data, crumbs }: { data: BusinessPageData; crumbs: Crumb[] }) {
  const { hero } = data
  const set = KIND_ICON_SET[data.kind]
  return (
    <header className="band band--dark about-hero biz-hero" id="top">
      <div className="wrap hgrid">
        <div>
          <Breadcrumb items={crumbs} />
          <div className="biz-hero__mark">
            <Media decorative media={data.logoOnDark} sizes="72px" />
          </div>
          <h1>
            {hero.titleLine1}
            {hero.titleLine2 ? <span>{hero.titleLine2}</span> : null}
          </h1>
          {hero.lead ? <p className="lead">{hero.lead}</p> : null}
          {hero.primary || hero.secondary ? (
            <div className="biz-hero__buttons">
              {hero.primary ? <Button href={hero.primary.href}>{hero.primary.label}</Button> : null}
              {hero.secondary ? (
                <Button href={hero.secondary.href} variant="ghost">
                  {hero.secondary.label}
                </Button>
              ) : null}
            </div>
          ) : null}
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
        {data.services && set ? (
          <ServiceOrbit
            exploreLabel="Explore this service"
            hasServicesSection
            hub={<Media decorative media={data.logo} sizes="160px" />}
            label={`${data.name} services`}
            services={data.services.items}
            set={set}
          />
        ) : null}
      </div>
    </header>
  )
}
