import type { ReactNode } from 'react'

import { Media } from '@/components/ui/Media'
import { RichText } from '@/components/ui/RichText'
import { Accordion } from '@/components/ui/Accordion'
import { Breadcrumb, Button, Eyebrow, SectionHead } from '@/components/ui/primitives'
import { PLATFORM_NAMES, type ContactData } from '@/lib/pages/contact'

const ICONS = {
  phone:
    'M5 4 H9 L11 9 L8.5 10.5 A11 11 0 0 0 13.5 15.5 L15 13 L20 15 V19 A2 2 0 0 1 18 21 A16 16 0 0 1 3 6 A2 2 0 0 1 5 4 Z',
  email:
    'M3 7 L12 13 L21 7 M5 5 H19 A2 2 0 0 1 21 7 V17 A2 2 0 0 1 19 19 H5 A2 2 0 0 1 3 17 V7 A2 2 0 0 1 5 5 Z',
  place:
    'M12 22 C12 22 19 15 19 10 A7 7 0 0 0 5 10 C5 15 12 22 12 22 Z M14.5 10 A2.5 2.5 0 1 0 9.5 10 A2.5 2.5 0 1 0 14.5 10 Z',
  web: 'M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 Z M3 12 H21 M12 3 C8 8 8 16 12 21 C16 16 16 8 12 3',
  clock: 'M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 Z M12 7 V12 L15 14',
  linkedin:
    'M4 9 H8 V20 H4 Z M6 4 A2 2 0 1 1 6 8 A2 2 0 1 1 6 4 Z M10 9 H14 V11 C15 9.5 17 9 18.5 9.5 C20 10 20 12 20 14 V20 H16 V14.5 C16 13 15.5 12.5 14.5 12.5 C13 12.5 12.5 13.5 12.5 15 V20 H10 Z',
  facebook:
    'M14 8 H16.5 V4 H14 C11.5 4 10 5.5 10 8 V10 H7.5 V14 H10 V21 H14 V14 H16.5 L17 10 H14 V8.5 C14 8.2 14.2 8 14.5 8 Z',
  instagram:
    'M7 3 H17 A4 4 0 0 1 21 7 V17 A4 4 0 0 1 17 21 H7 A4 4 0 0 1 3 17 V7 A4 4 0 0 1 7 3 Z M16 12 A4 4 0 1 1 8 12 A4 4 0 0 1 16 12 Z M17.5 6.5 H17.51',
} as const

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d={ICONS[name]} />
    </svg>
  )
}

const ExternalNote = () => <span className="sr-only"> (opens in a new tab)</span>

function QuickCard({
  href,
  icon,
  label,
  value,
}: {
  href: string
  icon: keyof typeof ICONS
  label: string
  value: string
}) {
  return (
    <a className="qc" href={href}>
      <span className="qc__icon">
        <Icon name={icon} />
      </span>
      <span className="qc__text">
        <small>{label}</small>
        <b>{value}</b>
      </span>
      <span aria-hidden="true" className="qc__arrow">
        →
      </span>
    </a>
  )
}

export function ContactHero({
  data,
  crumbs,
}: {
  data: ContactData
  crumbs: { label: string; href?: string }[]
}) {
  const { hero, quick, office, social } = data
  return (
    <header className="band band--dark contact-hero">
      <div className="wrap hgrid">
        <div>
          <Breadcrumb items={crumbs} />
          <h1>
            {hero.title}
            {hero.titleAccent ? <span>{hero.titleAccent}</span> : null}
          </h1>
          {hero.lead ? <p className="lead">{hero.lead}</p> : null}
        </div>
        <div>
          <div className="quick">
            {office.phone.href ? (
              <QuickCard
                href={office.phone.href}
                icon="phone"
                label={quick.callLabel}
                value={office.phone.display}
              />
            ) : null}
            <QuickCard
              href={`mailto:${office.email}`}
              icon="email"
              label={quick.emailLabel}
              value={office.email}
            />
            <QuickCard
              href="#office"
              icon="place"
              label={quick.visitLabel}
              value={office.locationLine}
            />
          </div>
          {social.links.length > 0 ? (
            <p className="qsoc">
              {social.links.map((link, index) => (
                <span key={link.platform}>
                  {index === 0
                    ? 'Follow us on '
                    : index === social.links.length - 1
                      ? ' and '
                      : ', '}
                  <a href={link.url} rel="noopener noreferrer" target="_blank">
                    {PLATFORM_NAMES[link.platform]}
                    <ExternalNote />
                  </a>
                </span>
              ))}
              .
            </p>
          ) : null}
        </div>
      </div>
    </header>
  )
}

export function FormIntro({ data }: { data: ContactData['form'] }) {
  return (
    <>
      {data.eyebrow ? <Eyebrow>{data.eyebrow}</Eyebrow> : null}
      {data.heading ? <h2>{data.heading}</h2> : null}
      {data.lead ? <p className="lead">{data.lead}</p> : null}
    </>
  )
}

export function OfficeCard({
  data,
  directionsLabel,
}: {
  data: ContactData['office']
  directionsLabel: string
}) {
  return (
    <aside className="side" id="office">
      <div className="office">
        <div className="office__head">
          <span className="qc__icon">
            <Icon name="place" />
          </span>
          <div>
            <small>{data.companyName}</small>
            <b>{data.locationLine}</b>
          </div>
        </div>
        <div className="office__body">
          <p className="office__addr">
            {data.addressLines.map((line, index) => (
              <span key={line + index}>
                {line}
                {index < data.addressLines.length - 1 ? <br /> : null}
              </span>
            ))}
          </p>
          <dl className="office__list">
            {data.phone.href ? (
              <>
                <dt>Phone</dt>
                <dd>
                  <a href={data.phone.href}>{data.phone.display}</a>
                </dd>
              </>
            ) : null}
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${data.email}`}>{data.email}</a>
            </dd>
            {data.whatsapp ? (
              <>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={data.whatsapp}>{data.whatsapp.replace('tel:', '')}</a>
                </dd>
              </>
            ) : null}
            {data.hours ? (
              <>
                <dt>Hours</dt>
                <dd>{data.hours}</dd>
              </>
            ) : null}
          </dl>
          {data.directionsUrl ? (
            <Button href={data.directionsUrl} variant="dark">
              {directionsLabel || 'Get directions'}
            </Button>
          ) : null}
        </div>
      </div>
    </aside>
  )
}

export function SocialCards({ data }: { data: ContactData['social'] }) {
  if (data.cards.length === 0) return null
  return (
    <>
      <SectionHead
        eyebrow={data.section.eyebrow}
        lead={data.section.lead}
        title={data.section.heading}
      />
      <ul className="sgrid">
        {data.cards.map((card) => (
          <li key={card.platform}>
            <a className="scard" href={card.url} rel="noopener noreferrer" target="_blank">
              <span className="scard__icon">
                <Icon name={card.platform} />
              </span>
              <span>
                <b>{PLATFORM_NAMES[card.platform]}</b>
                {card.label ? <small>{card.label}</small> : null}
                {card.text ? <span className="scard__text">{card.text}</span> : null}
              </span>
              <ExternalNote />
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

export function FloridCard({ data }: { data: ContactData['hotel'] }) {
  const { section } = data
  return (
    <div className="florid">
      {data.image ? (
        <div className="florid__image">
          <Media media={data.image} sizes="(max-width: 900px) 100vw, 560px" />
        </div>
      ) : null}
      <div className="florid__text">
        {data.logo ? (
          <div className="florid__logo">
            <Media decorative media={data.logo} sizes="200px" />
          </div>
        ) : null}
        {section.heading ? <h2>{section.heading}</h2> : <h2>{data.name}</h2>}
        {section.lead ? <p>{section.lead}</p> : null}
        <ul className="rlinks">
          {data.phone.href ? (
            <li>
              <a href={data.phone.href}>
                <Icon name="phone" />
                {data.phone.display}
                <span>Reservations</span>
              </a>
            </li>
          ) : null}
          <li>
            <a href={`mailto:${data.email}`}>
              <Icon name="email" />
              {data.email}
              <span>Email</span>
            </a>
          </li>
          <li>
            <a href={data.website.href} rel="noopener noreferrer" target="_blank">
              <Icon name="web" />
              {data.website.label}
              <span>Website</span>
              <ExternalNote />
            </a>
          </li>
        </ul>
      </div>
    </div>
  )
}

export function Faq({ data }: { data: ContactData['faq'] }): ReactNode {
  if (data.items.length === 0) return null
  return (
    <div className="fq">
      <div>
        {data.section.eyebrow ? <Eyebrow>{data.section.eyebrow}</Eyebrow> : null}
        <h2>{data.section.heading}</h2>
        {data.section.lead ? <p className="lead">{data.section.lead}</p> : null}
      </div>
      <Accordion
        items={data.items.map((item) => ({
          id: String(item.id),
          title: item.question,
          content: <RichText data={item.answer} />,
        }))}
      />
    </div>
  )
}
