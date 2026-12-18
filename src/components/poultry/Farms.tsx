import { Head } from '@/components/business/Head'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import type { PoultryPageData } from '@/lib/pages/poultry'

/** Farm cards with their figures, the share of capacity (computed) and the timeline (from start years). */
export function Farms({ data }: { data: NonNullable<PoultryPageData['farms']> }) {
  const { section, items, share, timeline } = data
  return (
    <Band aria-labelledby="farms-h" id="farms" tone="grey">
      <Head id="farms-h" section={section} />
      <ul className="farms">
        {items.map((farm) => (
          <li key={farm.key}>
            <article className="farm">
              {farm.image ? (
                <div className="farm__ph">
                  <Media media={farm.image} sizes="(min-width: 900px) 45vw, 90vw" />
                  {farm.tag ? <span>{farm.tag}</span> : null}
                </div>
              ) : null}
              <div className="farm__bd">
                <h3>{farm.name}</h3>
                {farm.place ? <div className="meta">{farm.place}</div> : null}
                <dl className="spec">
                  {farm.specs.map((spec, i) => (
                    <div key={`${spec.label}-${i}`}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
                {farm.description ? <p>{farm.description}</p> : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
      {items.length > 1 ? (
        <div className="share">
          <b>{share.label}</b>
          <div aria-hidden="true" className="share__bar">
            {share.items.map((entry, i) => (
              <i key={entry.name} data-i={i} style={{ width: `${entry.percent}%` }} />
            ))}
          </div>
          <span>
            {share.items.map((entry, i) => (
              <span key={entry.name}>
                {i > 0 ? ' · ' : null}
                <b>
                  {entry.name} {Math.round(entry.percent)}%
                </b>
              </span>
            ))}
          </span>
        </div>
      ) : null}
      {timeline.length > 0 ? (
        <ol className="tl">
          {timeline.map((entry) => (
            <li key={entry.when + entry.text}>
              <b>{entry.when}</b>
              <span>{entry.text}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </Band>
  )
}
