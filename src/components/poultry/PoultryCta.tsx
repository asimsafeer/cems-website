import { Band, Button } from '@/components/ui/primitives'
import type { PoultryPageData } from '@/lib/pages/poultry'

import { POULTRY_UI } from './labels'

/** Closing band: email, phone and a link to the enquiry form with Poultry chosen. */
export function PoultryCta({ data }: { data: PoultryPageData['cta'] }) {
  return (
    <Band aria-labelledby="contact-h" id="contact" tone="orange">
      <div className="cta-band">
        <div>
          <h2 id="contact-h">{data.heading}</h2>
          {data.text ? <p className="lead">{data.text}</p> : null}
        </div>
        <div className="cta-band__actions">
          {data.email ? (
            <Button href={data.email.href} variant="dark">
              {POULTRY_UI.emailLabel} {data.email.label}
            </Button>
          ) : null}
          {data.phone?.href ? (
            <Button href={data.phone.href} variant="dark">
              {POULTRY_UI.callLabel} {data.phone.label}
            </Button>
          ) : null}
          <Button href={data.form.href} variant="ghost">
            {POULTRY_UI.sendEnquiry}
          </Button>
        </div>
      </div>
    </Band>
  )
}
