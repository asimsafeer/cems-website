import { CounterFigure } from '@/components/ui/CounterFigure'
import { Media } from '@/components/ui/Media'
import { Button, Wrap } from '@/components/ui/primitives'
import type { HomeData } from '@/lib/pages/home'

export function BrtSpotlight({ data }: { data: HomeData['spotlight'] }) {
  if (!data.heading) return null
  return (
    <section className="band spot" id="spotlight">
      {data.image ? (
        <div aria-hidden="true" className="spot__bg">
          <Media decorative media={data.image} sizes="100vw" />
        </div>
      ) : null}
      <Wrap>
        <div className="spot__grid">
          <div>
            {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
            <h2>{data.heading}</h2>
            {data.text ? <p className="lead">{data.text}</p> : null}
            {data.button ? (
              <p style={{ marginTop: 24 }}>
                <Button href={data.button.href}>{data.button.label}</Button>
              </p>
            ) : null}
          </div>
          {data.figures.length > 0 ? (
            <ul className="spot__tiles">
              {data.figures.map((figure) => (
                <li key={figure.key}>
                  <CounterFigure label={figure.label} suffix={figure.suffix} value={figure.value} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Wrap>
    </section>
  )
}
