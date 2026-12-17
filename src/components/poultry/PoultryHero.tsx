import { Media } from '@/components/ui/Media'
import { Breadcrumb, Button, type Crumb } from '@/components/ui/primitives'
import { splitEmphasis } from '@/lib/emphasis'
import type { PoultryPageData } from '@/lib/pages/poultry'

import { POULTRY_UI } from './labels'

/** Light hero: lock-up, heading with italic emphasis, intro, buttons, three photos and a floating caption. */
export function PoultryHero({ data, crumbs }: { data: PoultryPageData; crumbs: Crumb[] }) {
  const { hero } = data
  const [a, b, c] = hero.photos
  return (
    <header className="band poultry-hero" id="top">
      <div className="wrap phero">
        <div>
          <Breadcrumb items={crumbs} />
          <div className="lock">
            <div className="lock__badge">
              <Media decorative media={data.logo} sizes="46px" />
            </div>
            <div>
              <b>{data.name}</b>
              <span>{POULTRY_UI.aCemsBusiness}</span>
            </div>
          </div>
          <h1>
            {splitEmphasis([hero.titleLine1, hero.titleLine2].filter(Boolean).join(' ')).map(
              (part, i) =>
                part.em ? <em key={i}>{part.text}</em> : <span key={i}>{part.text}</span>,
            )}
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
        {a ? (
          <div className="hpics" data-n={hero.photos.length}>
            <Media className="hpics__a" media={a} priority sizes="(min-width: 900px) 30vw, 60vw" />
            {b ? (
              <Media className="hpics__b" media={b} sizes="(min-width: 900px) 25vw, 40vw" />
            ) : null}
            {c ? (
              <Media className="hpics__c" media={c} sizes="(min-width: 900px) 25vw, 40vw" />
            ) : null}
            {hero.caption ? (
              <div className="hcap">
                <b>{hero.caption.title}</b>
                {hero.caption.text ? <span>{hero.caption.text}</span> : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  )
}
