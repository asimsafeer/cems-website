import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { submitEnquiry } from '@/actions/enquiries'
import { ContactForm } from '@/components/contact/ContactForm'
import {
  ContactHero,
  Faq,
  FloridCard,
  FormIntro,
  OfficeCard,
  SocialCards,
} from '@/components/contact/Sections'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Band } from '@/components/ui/primitives'
import { getEnv } from '@/env'
import { sanitisePrefill } from '@/lib/enquiry/schema'
import { newFormToken } from '@/lib/enquiry/token'
import { getContactData } from '@/lib/pages/contact'
import { JsonLd } from '@/components/seo/JsonLd'
import { chromeOrganizationLd } from '@/lib/seo/chrome'
import { breadcrumbLd } from '@/lib/seo/jsonld'
import { pageMetadata } from '@/lib/pages/metadata'
import { getSiteChrome } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode()
  const [data, chrome] = await Promise.all([getContactData(isEnabled), getSiteChrome()])
  return pageMetadata({
    seo: data.seo,
    siteName: chrome.companyName,
    fallbackTitle: [data.hero.title, data.hero.titleAccent].filter(Boolean).join(' '),
    fallbackDescription: data.hero.lead,
    path: '/contact',
  })
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ContactPage({ searchParams }: Props) {
  const { isEnabled } = await draftMode()
  const [data, chrome, query] = await Promise.all([
    getContactData(isEnabled),
    getSiteChrome(),
    searchParams,
  ])
  const initial = sanitisePrefill(query)

  return (
    <>
      {isEnabled ? <LivePreviewListener /> : null}
      <JsonLd
        data={[
          chromeOrganizationLd(chrome),
          breadcrumbLd([
            { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
            { label: 'Contact us' },
          ]),
        ]}
      />
      <ContactHero
        crumbs={[
          { label: chrome.nav.leadingLinks[0]?.label ?? 'Home', href: '/' },
          { label: 'Contact us' },
        ]}
        data={data}
      />
      <Band id="enquiry">
        <div className="fgrid">
          <div>
            <FormIntro data={data.form} />
            <ContactForm
              action={submitEnquiry}
              errorMessage={data.errorMessage}
              estimate={initial.estimate || undefined}
              formToken={newFormToken('contact')}
              guidance={data.guidance}
              initial={initial}
              page="/contact"
              successMessage={data.successMessage}
              turnstileSiteKey={getEnv().TURNSTILE_SITE_KEY}
            />
          </div>
          <OfficeCard data={data.office} directionsLabel={data.quick.directionsLabel} />
        </div>
      </Band>
      {data.social.cards.length > 0 ? (
        <Band id="social" tone="dark">
          <SocialCards data={data.social} />
        </Band>
      ) : null}
      <Band id="florid" tone="grey">
        <FloridCard data={data.hotel} />
      </Band>
      {data.faq.items.length > 0 ? (
        <Band id="faq">
          <Faq data={data.faq} />
        </Band>
      ) : null}
    </>
  )
}
