import Link from 'next/link'
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

import { isExternal } from '@/lib/href'

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

export function Wrap({ className, ...rest }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cx('wrap', className)} {...rest} />
}

type BandProps = ComponentPropsWithoutRef<'section'> & {
  tone?: 'white' | 'grey' | 'dark' | 'orange'
  as?: ElementType
}

/** Full-width section with the shared vertical rhythm. */
export function Band({
  tone = 'white',
  as: Tag = 'section',
  className,
  children,
  ...rest
}: BandProps) {
  return (
    <Tag className={cx('band', tone !== 'white' && `band--${tone}`, className)} {...rest}>
      <Wrap>{children}</Wrap>
    </Tag>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="eyebrow">{children}</span>
}

type SectionHeadProps = {
  eyebrow?: ReactNode
  title: ReactNode
  lead?: ReactNode
  id?: string
  level?: 'h1' | 'h2'
}

/** One layout for every section heading: eyebrow, title, lead. */
export function SectionHead({ eyebrow, title, lead, id, level = 'h2' }: SectionHeadProps) {
  const Heading = level
  return (
    <div className="shead">
      <div>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Heading id={id}>{title}</Heading>
      </div>
      {lead ? <p className="lead">{lead}</p> : null}
    </div>
  )
}

type ButtonOwn = { variant?: 'primary' | 'ghost' | 'dark'; className?: string; children: ReactNode }

type ButtonAsLink = ButtonOwn & { href: string } & Omit<
    ComponentPropsWithoutRef<'a'>,
    'href' | 'className' | 'children'
  >
type ButtonAsButton = ButtonOwn & { href?: undefined } & Omit<
    ComponentPropsWithoutRef<'button'>,
    'className' | 'children'
  >

/** Link or button with the same hover, active, focus and disabled states. */
export function Button(props: ButtonAsLink | ButtonAsButton) {
  const { variant = 'primary', className, children, ...rest } = props
  const classes = cx('btn', variant !== 'primary' && `btn--${variant}`, className)

  if ('href' in rest && rest.href !== undefined) {
    const { href, ...anchor } = rest as Omit<ButtonAsLink, keyof ButtonOwn>
    return isExternal(href) ? (
      <a className={classes} href={href} rel="noopener" target="_blank" {...anchor}>
        {children}
      </a>
    ) : (
      <Link className={classes} href={href} {...anchor}>
        {children}
      </Link>
    )
  }
  return (
    <button className={classes} type="button" {...(rest as ComponentPropsWithoutRef<'button'>)}>
      {children}
    </button>
  )
}

export function Pill({ accent, children }: { accent?: boolean; children: ReactNode }) {
  return <span className={cx('pill', accent && 'pill--accent')}>{children}</span>
}

type CardProps = { href?: string; className?: string; children: ReactNode }

export function Card({ href, className, children }: CardProps) {
  if (href) {
    return (
      <Link className={cx('card', className)} href={href}>
        {children}
      </Link>
    )
  }
  return <div className={cx('card', className)}>{children}</div>
}

type FigureProps = { value: ReactNode; suffix?: string; label: ReactNode }

/** Value + suffix + label. Wraps at narrow widths instead of overflowing. */
export function Figure({ value, suffix, label }: FigureProps) {
  return (
    <div className="fig">
      <div className="fig__value">
        {value}
        {suffix ? <i className="fig__suffix">{suffix}</i> : null}
      </div>
      <div className="fig__label">{label}</div>
    </div>
  )
}

export type Crumb = { label: string; href?: string }

export function Breadcrumb({ items }: { items: Crumb[] }) {
  if (items.length === 0) return null
  return (
    <nav aria-label="Breadcrumb" className="crumb">
      <ol>
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={item.label + index}>
              {item.href && !last ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                <span aria-current={last ? 'page' : undefined}>{item.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

type CtaBandProps = {
  title: ReactNode
  lead?: ReactNode
  primary: { label: string; href: string }
  secondary?: { label: string; href: string }
  tone?: 'dark' | 'orange' | 'grey'
}

export function CtaBand({ title, lead, primary, secondary, tone = 'dark' }: CtaBandProps) {
  return (
    <Band tone={tone}>
      <div className="cta-band">
        <div>
          <h2>{title}</h2>
          {lead ? <p className="lead">{lead}</p> : null}
        </div>
        <div className="cta-band__actions">
          <Button href={primary.href} variant={tone === 'orange' ? 'dark' : 'primary'}>
            {primary.label}
          </Button>
          {secondary ? (
            <Button href={secondary.href} variant="ghost">
              {secondary.label}
            </Button>
          ) : null}
        </div>
      </div>
    </Band>
  )
}

export function VisuallyHidden({
  children,
  as: Tag = 'span',
}: {
  children: ReactNode
  as?: ElementType
}) {
  return <Tag className="sr-only">{children}</Tag>
}
