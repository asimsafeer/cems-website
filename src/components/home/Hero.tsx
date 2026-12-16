import { Media } from '@/components/ui/Media'
import { Button } from '@/components/ui/primitives'
import type { HomeData } from '@/lib/pages/home'

import { HeroSlider } from './HeroSlider'

export function Hero({ data }: { data: HomeData }) {
  const { hero, slides } = data
  return (
    <HeroSlider
      slides={slides.map((slide, index) => ({
        id: slide.id,
        title: slide.title,
        caption: slide.caption,
        node: (
          <Media
            alt={slide.image.alt}
            decorative={slide.image.decorative}
            media={slide.image}
            priority={index === 0}
            sizes="100vw"
          />
        ),
      }))}
    >
      {hero.eyebrow ? <span className="eyebrow">{hero.eyebrow}</span> : null}
      <h1>
        {hero.title}
        {hero.titleAccent ? (
          <>
            {' '}
            <em>{hero.titleAccent}</em>
          </>
        ) : null}
      </h1>
      {hero.lead ? <p className="hero__lead">{hero.lead}</p> : null}
      {hero.primary || hero.secondary ? (
        <div className="hero__actions">
          {hero.primary ? <Button href={hero.primary.href}>{hero.primary.label}</Button> : null}
          {hero.secondary ? (
            <Button href={hero.secondary.href} variant="ghost">
              {hero.secondary.label}
            </Button>
          ) : null}
        </div>
      ) : null}
    </HeroSlider>
  )
}
