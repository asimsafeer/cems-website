import { Media } from '@/components/ui/Media'
import { Breadcrumb, Button, type Crumb } from '@/components/ui/primitives'
import type { HotelPageData } from '@/lib/pages/hotel'

/** Full-bleed photo with an overlay: breadcrumb, mark, heading with an orange second line, intro, two buttons. */
export function HotelHero({ data, crumbs }: { data: HotelPageData; crumbs: Crumb[] }) {
  const { hero } = data
  const background = hero.photos[0] ?? null
  return (
    <header className="band hotel-hero" id="top">
      {background ? (
        <Media className="hotel-hero__bg" media={background} priority sizes="100vw" />
      ) : null}
      <div className="wrap hotel-hero__grid">
        <div className="hotel-hero__text">
          <Breadcrumb items={crumbs} />
          <div className="hotel-hero__mark">
            <Media decorative media={data.logoOnDark} sizes="32px" />
            <span>{data.name}</span>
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
        </div>
      </div>
    </header>
  )
}
