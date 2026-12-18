import Link from 'next/link'

import { Head } from '@/components/business/Head'
import { Icon } from '@/components/ui/Icon'
import { Band } from '@/components/ui/primitives'
import type { HotelPageData } from '@/lib/pages/hotel'

import { HOTEL_LABELS as L } from './labels'

/** Packages by type of guest. No prices or durations: guests enquire, with the package filled in. */
export function Packages({ data }: { data: NonNullable<HotelPageData['packages']> }) {
  return (
    <Band aria-labelledby="packages-h" id="packages" tone="grey">
      <Head id="packages-h" section={data.section} />
      <ul className="pgrid">
        {data.items.map((pkg) => (
          <li key={pkg.key}>
            <article className="pk">
              <Icon className="pk__icon" name={pkg.icon} set="hospitality" />
              <h3>{pkg.name}</h3>
              {pkg.summary ? <p className="for">{pkg.summary}</p> : null}
              {pkg.bullets.length > 0 ? (
                <ul className="tick">
                  {pkg.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
              {pkg.enquire ? (
                <Link
                  aria-label={`${L.enquire}: ${pkg.name}`}
                  className="btn btn--ghost pk__cta"
                  href={`/businesses/hospitality?package=${encodeURIComponent(pkg.key)}#visit`}
                  scroll
                >
                  {L.enquire}
                </Link>
              ) : null}
            </article>
          </li>
        ))}
      </ul>
    </Band>
  )
}
