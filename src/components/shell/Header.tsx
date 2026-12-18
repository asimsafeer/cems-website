'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import { isCurrent, isExternal } from '@/lib/href'
import type { BusinessLink, NavLink } from '@/lib/site'

type Props = {
  logoAlt: string
  leadingLinks: NavLink[]
  businessesLabel: string
  businessMenu: BusinessLink[]
  trailingLinks: NavLink[]
  cta: NavLink
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const DESKTOP_HOVER = '(hover: hover) and (min-width: 881px)'

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path
        d="M2 4l4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Header({
  logoAlt,
  leadingLinks,
  businessesLabel,
  businessMenu,
  trailingLinks,
  cta,
}: Props) {
  const pathname = usePathname() ?? '/'
  const menuId = useId()
  const businessesId = useId()

  const [menuOpen, setMenuOpen] = useState(false)
  const [ddOpen, setDdOpen] = useState(false)

  const navRef = useRef<HTMLElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const ddRef = useRef<HTMLDivElement>(null)
  const ddButtonRef = useRef<HTMLButtonElement>(null)

  // Close everything after navigating (state derived during render, per React guidance).
  const [openedOn, setOpenedOn] = useState(pathname)
  if (openedOn !== pathname) {
    setOpenedOn(pathname)
    setDdOpen(false)
    setMenuOpen(false)
  }

  // Body scroll lock while the mobile menu is open.
  useEffect(() => {
    if (!menuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  // Leaving the mobile layout closes the mobile menu.
  useEffect(() => {
    const query = window.matchMedia('(min-width: 881px)')
    const onChange = () => {
      if (query.matches) setMenuOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  // Outside click closes the dropdown and the mobile menu.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (ddRef.current && !ddRef.current.contains(target)) setDdOpen(false)
      if (navRef.current && !navRef.current.contains(target)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  // Focus the first menu item once the menu has opened (after React commits the open state).
  const focusOnOpen = useRef(false)
  useEffect(() => {
    if (!ddOpen || !focusOnOpen.current) return
    focusOnOpen.current = false
    ddRef.current?.querySelector<HTMLElement>('.nav__dd-item')?.focus()
  }, [ddOpen])

  const onNavKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      const inDropdown = ddRef.current?.contains(document.activeElement)
      if (ddOpen) {
        setDdOpen(false)
        if (inDropdown) ddButtonRef.current?.focus()
        if (!menuOpen) return
      }
      if (menuOpen) {
        setMenuOpen(false)
        burgerRef.current?.focus()
      }
      return
    }

    // Focus trap while the mobile menu is open.
    if (event.key === 'Tab' && menuOpen && navRef.current) {
      const items = Array.from(navRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      )
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }

  const onDropdownKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(ddRef.current?.querySelectorAll<HTMLElement>('.nav__dd-item') ?? [])
    const index = items.indexOf(document.activeElement as HTMLElement)
    const move = (to: number) => {
      event.preventDefault()
      items[(to + items.length) % items.length]?.focus()
    }

    if (event.target === ddButtonRef.current) {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        focusOnOpen.current = true
        if (ddOpen) ddRef.current?.querySelector<HTMLElement>('.nav__dd-item')?.focus()
        else setDdOpen(true)
      }
      return
    }
    if (index === -1) return
    if (event.key === 'ArrowDown') move(index + 1)
    else if (event.key === 'ArrowUp') {
      if (index === 0) {
        event.preventDefault()
        ddButtonRef.current?.focus()
      } else move(index - 1)
    } else if (event.key === 'Home') move(0)
    else if (event.key === 'End') move(items.length - 1)
  }

  const onDropdownBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    if (next && ddRef.current?.contains(next)) return
    setDdOpen(false)
  }

  const hoverEnabled = () => window.matchMedia(DESKTOP_HOVER).matches
  const businessesCurrent = businessMenu.some((item) => isCurrent(pathname, item.href))

  const renderLink = (link: NavLink) => {
    const external = isExternal(link.href)
    const current = isCurrent(pathname, link.href)
    return external ? (
      <a
        key={link.label + link.href}
        className="nav__link"
        href={link.href}
        rel="noopener"
        target="_blank"
      >
        {link.label}
      </a>
    ) : (
      <Link
        key={link.label + link.href}
        aria-current={current ? 'page' : undefined}
        className="nav__link"
        href={link.href}
      >
        {link.label}
      </Link>
    )
  }

  return (
    <header>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape and the mobile focus trap are delegated from the landmark; every focus target inside is a real link or button */}
      <nav
        ref={navRef}
        aria-label="Main"
        className="nav"
        data-menu={menuOpen ? 'open' : 'closed'}
        onKeyDown={onNavKeyDown}
      >
        <div className="nav__in">
          <Link aria-label="CEMS home" className="nav__logo" href="/">
            <Image
              alt={logoAlt}
              height={136}
              loading="eager"
              sizes="142px"
              src="/brand/cems-logo-white.png"
              width={440}
            />
          </Link>

          <div className="nav__links" id={menuId}>
            {leadingLinks.map(renderLink)}

            {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- wrapper delegating arrow-key, hover and blur handling for the disclosure button and its links */}
            <div
              ref={ddRef}
              className="nav__dd"
              data-open={ddOpen ? 'true' : 'false'}
              onBlur={onDropdownBlur}
              onKeyDown={onDropdownKeyDown}
              onMouseEnter={() => hoverEnabled() && setDdOpen(true)}
              onMouseLeave={() => hoverEnabled() && setDdOpen(false)}
            >
              <button
                ref={ddButtonRef}
                aria-controls={businessesId}
                aria-expanded={ddOpen}
                className="nav__dd-btn"
                data-current={businessesCurrent ? 'true' : undefined}
                type="button"
                onClick={(event) => {
                  // A mouse click on a hover-capable screen keeps the menu open (hover already opened it);
                  // Enter, Space and touch toggle.
                  if (event.detail > 0 && hoverEnabled()) setDdOpen(true)
                  else setDdOpen((open) => !open)
                }}
              >
                {businessesLabel}
                <Chevron />
              </button>
              <div className="nav__dd-menu" id={businessesId}>
                {businessMenu.map((item) => (
                  <Link
                    key={item.href}
                    aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                    className="nav__dd-item"
                    href={item.href}
                  >
                    <Image alt="" height={34} src={item.logoSrc} width={34} />
                    <span>
                      {item.label}
                      <small>{item.subtitle}</small>
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {trailingLinks.map(renderLink)}
          </div>

          <Link className="btn nav__cta" href={cta.href}>
            {cta.label}
          </Link>

          <button
            ref={burgerRef}
            aria-controls={menuId}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="nav__burger"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg aria-hidden="true" className="m" focusable="false" viewBox="0 0 24 24">
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
            <svg aria-hidden="true" className="x" focusable="false" viewBox="0 0 24 24">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          </button>
        </div>
      </nav>
    </header>
  )
}
