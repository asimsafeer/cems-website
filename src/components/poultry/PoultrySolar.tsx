import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { RichText } from '@/components/ui/RichText'
import type { PoultryPageData } from '@/lib/pages/poultry'

/** Solar at the farms: photo, text, and one bar per farm over the total (computed). */
export function PoultrySolar({ data }: { data: NonNullable<PoultryPageData['solar']> }) {
  const { section, text, image, bars } = data
  return (
    <Band aria-labelledby="solar-h" id="solar">
      <div className="sol">
        {image ? (
          <div className="sol__ph">
            <Media media={image} sizes="(min-width: 900px) 50vw, 90vw" />
          </div>
        ) : null}
        <div>
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          <h2 id="solar-h">{section.heading}</h2>
          {text ? (
            <RichText className="sol__text" data={text} />
          ) : section.lead ? (
            <p className="lead">{section.lead}</p>
          ) : null}
          {bars.length > 0 ? (
            <ul className="kw">
              {bars.map((bar) => (
                <li key={bar.label}>
                  <b>{bar.label}</b>
                  <em>{bar.kw.toLocaleString('en-US')} kW</em>
                  <span aria-hidden="true" className="tr">
                    <i style={{ width: `${bar.percent}%` }} />
                  </span>
                  {bar.note ? <small>{bar.note}</small> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </Band>
  )
}
