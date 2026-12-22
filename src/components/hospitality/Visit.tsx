import dynamic from 'next/dynamic'
import { Suspense } from 'react'

import { submitHotelEnquiry } from '@/actions/enquiries'
import { Band } from '@/components/ui/primitives'
import { getEnv } from '@/env'
import type { HotelPageData } from '@/lib/pages/hotel'

import { HOTEL_LABELS as L } from './labels'

const EnquiryForm = dynamic(() => import('./EnquiryForm').then((m) => m.EnquiryForm))

const ICONS = {
  phone:
    'M14 6 L20 6 L23 16 L18 20 C21 27 25 31 32 34 L36 29 L46 32 V38 C46 41 43 44 40 44 C21 43 5 27 4 8 C4 7 5 6 6 6 Z',
  email: 'M5 10 H43 V38 H5 Z M6 13 L24 26 L42 13',
  website:
    'M6 24 H42 M24 6 C16 15 16 33 24 42 M24 6 C32 15 32 33 24 42 M6 24 A18 18 0 1 0 42 24 A18 18 0 1 0 6 24',
  address:
    'M24 44 C24 44 38 30 38 19 A14 14 0 0 0 10 19 C10 30 24 44 24 44 Z M29 19 A5 5 0 1 0 19 19 A5 5 0 1 0 29 19',
} as const

function CardIcon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 48 48">
      <path d={d} fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="3" />
    </svg>
  )
}

/** Plan your visit: contact cards with real links, and the enquiry form. */
export function Visit({ data }: { data: HotelPageData['visit'] }) {
  const { section, contact } = data
  return (
    <Band aria-labelledby="visit-h" id="visit" tone="dark">
      <div className="visit">
        <div>
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          <h2 id="visit-h">{section.heading}</h2>
          {data.intro ? <p className="lead">{data.intro}</p> : null}
          {data.note ? <p className="note">{data.note}</p> : null}
          <ul className="vcards">
            {contact.phone.href ? (
              <li>
                <a className="vc" href={contact.phone.href}>
                  <CardIcon d={ICONS.phone} />
                  <div>
                    <b>{L.call}</b>
                    <span>{contact.phone.display}</span>
                  </div>
                </a>
              </li>
            ) : null}
            <li>
              <a className="vc" href={contact.email.href}>
                <CardIcon d={ICONS.email} />
                <div>
                  <b>{L.email}</b>
                  <span>{contact.email.address}</span>
                </div>
              </a>
            </li>
            <li>
              <a
                className="vc"
                href={contact.website.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                <CardIcon d={ICONS.website} />
                <div>
                  <b>{L.website}</b>
                  <span>{contact.website.label}</span>
                </div>
              </a>
            </li>
            {contact.directions ? (
              <li>
                <a
                  className="vc"
                  href={contact.directions.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <CardIcon d={ICONS.address} />
                  <div>
                    <b>{contact.directions.label}</b>
                    <span>{contact.directions.address || contact.directions.href}</span>
                  </div>
                </a>
              </li>
            ) : null}
          </ul>
        </div>
        <div className="visit__form">
          <Suspense fallback={null}>
            <EnquiryForm
              action={submitHotelEnquiry}
              contact={contact}
              turnstileSiteKey={getEnv().TURNSTILE_SITE_KEY}
              heading={data.formHeading}
              packages={data.packageOptions}
              rooms={data.roomOptions}
            />
          </Suspense>
        </div>
      </div>
    </Band>
  )
}
