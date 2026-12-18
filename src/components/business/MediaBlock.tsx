import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { CounterFigure } from '@/components/ui/CounterFigure'
import { Tabs } from '@/components/ui/Tabs'
import type { BusinessPageData, GalleryItemView, OwnSiteView } from '@/lib/pages/business'

import { Head } from './Head'
import { LABELS } from './labels'
import { PhotoCarousel } from './PhotoCarousel'

function Totals({ figures }: { figures: NonNullable<BusinessPageData['media']>['totals'] }) {
  if (figures.length === 0) return null
  return (
    <ul className="ototal">
      {figures.map((figure) => (
        <li key={figure.key}>
          <CounterFigure label={figure.label} suffix={figure.suffix} value={figure.value} />
        </li>
      ))}
    </ul>
  )
}

function OwnSite({ site }: { site: OwnSiteView }) {
  return (
    <div className="own">
      <PhotoCarousel
        label={`${site.name} photos`}
        photos={site.photos}
        sizes="(width <= 800px) 100vw, 600px"
      />
      <div className="ocard">
        <h3>{site.name}</h3>
        {site.where ? <div className="where">{site.where}</div> : null}
        <dl className="ospec">
          {site.kw !== null ? (
            <div>
              <dd>{site.kw.toLocaleString('en-US')} kW</dd>
              <dt>{LABELS.systemSize}</dt>
            </div>
          ) : null}
          {site.type ? (
            <div>
              <dd>{site.type}</dd>
              <dt>{LABELS.systemType}</dt>
            </div>
          ) : null}
        </dl>
        {site.description ? <p>{site.description}</p> : null}
      </div>
    </div>
  )
}

function GalleryItem({ item }: { item: GalleryItemView }) {
  return (
    <div className="own">
      <figure className="gfig">
        <div className="gfig__frame">
          <Media media={item.image} sizes="(width <= 800px) 100vw, 600px" />
          {item.image.credit ? (
            <figcaption className="credit">{item.image.credit}</figcaption>
          ) : null}
        </div>
      </figure>
      <div className="ocard">
        <h3>{item.name}</h3>
        {item.where ? <div className="where">{item.where}</div> : null}
        {item.sector ? <p className="ocard__sector">{item.sector}</p> : null}
        {item.scope ? <p>{item.scope}</p> : null}
        {item.description ? <p>{item.description}</p> : null}
        {item.points.length > 0 ? (
          <ul className="tick">
            {item.points.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  )
}

/** Energy: "Solar we built and run ourselves". MEP and O&M: the gallery. */
export function MediaBlock({ data }: { data: BusinessPageData }) {
  const media = data.media
  if (!media) return null
  const tabs =
    media.kind === 'own'
      ? media.sites.map((site, i) => ({
          id: `site-${i}`,
          label: site.name,
          content: <OwnSite site={site} />,
        }))
      : media.gallery.map((item, i) => ({
          id: `item-${i}`,
          label: item.name,
          content: <GalleryItem item={item} />,
        }))
  return (
    <Band aria-labelledby={`${media.id}-h`} id={media.id} tone="dark">
      <Head id={`${media.id}-h`} section={media.section} />
      <Tabs className="pilltabs" label={media.section.heading || media.id} tabs={tabs} />
      <Totals figures={media.totals} />
    </Band>
  )
}
