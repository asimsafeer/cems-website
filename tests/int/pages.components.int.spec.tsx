import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { HeroSlider } from '@/components/home/HeroSlider'
import { RecognitionWall } from '@/components/home/RecognitionWall'
import { Marquee } from '@/components/ui/Marquee'
import type { RecognitionView } from '@/lib/pages/home'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const slides = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `s${i}`,
    title: `Slide ${i}`,
    caption: `Caption ${i}`,
    node: <span>pic {i}</span>,
  }))

describe('HeroSlider', () => {
  it('shows no controls for one slide and nothing broken for none', () => {
    const { unmount } = render(
      <HeroSlider slides={slides(1)}>
        <h1>Hello</h1>
      </HeroSlider>,
    )
    expect(screen.queryByRole('button', { name: /pause/i })).toBeNull()
    expect(screen.queryByRole('group', { name: /choose a slide/i })).toBeNull()
    unmount()
    render(
      <HeroSlider slides={[]}>
        <h1>Hello</h1>
      </HeroSlider>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeTruthy()
  })

  it('autoplays, announces nothing per tick, and stops for good when paused', () => {
    vi.useFakeTimers()
    render(
      <HeroSlider slides={slides(3)}>
        <h1>Hello</h1>
      </HeroSlider>,
    )
    const caption = () => document.querySelector('.hero__caption')?.textContent
    expect(caption()).toContain('Slide 0')

    act(() => {
      vi.advanceTimersByTime(6000)
    })
    expect(caption()).toContain('Slide 1')
    // The caption is not a live region and the status region stays empty on a timer change.
    expect(screen.getByRole('status').textContent).toBe('')

    fireEvent.click(screen.getByRole('button', { name: 'Pause slideshow' }))
    act(() => {
      vi.advanceTimersByTime(30000)
    })
    expect(caption()).toContain('Slide 1')

    fireEvent.click(screen.getByRole('button', { name: 'Play slideshow' }))
    act(() => {
      vi.advanceTimersByTime(6000)
    })
    expect(caption()).toContain('Slide 2')
  })

  it('announces a change only when the visitor makes it', () => {
    render(
      <HeroSlider slides={slides(3)}>
        <h1>Hello</h1>
      </HeroSlider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }))
    expect(screen.getByRole('status').textContent).toBe('Slide 2 of 3: Slide 1')
    fireEvent.click(screen.getByRole('button', { name: /Slide 1 of 3/ }))
    expect(document.querySelector('.hero__caption')?.textContent).toContain('Slide 0')
    const dots = within(screen.getByRole('group', { name: /choose a slide/i })).getAllByRole(
      'button',
    )
    expect(dots.map((d) => d.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false'])
  })
})

const rec = (id: number, issuerKey: string, title: string): RecognitionView => ({
  id,
  title,
  issuerKey,
  issuerLabel: issuerKey.toUpperCase(),
  period: '2024',
  description: '',
  image: { url: `/brand/cems-gear.png`, width: 237, height: 240, alt: title, decorative: false },
})

describe('RecognitionWall', () => {
  const items = [rec(1, 'tp', 'A'), rec(2, 'tp', 'B'), rec(3, 'un', 'C')]
  const issuers = [
    { key: 'tp', label: 'TP', count: 2 },
    { key: 'un', label: 'UN', count: 1 },
  ]

  it('counts per issuer, filters, and has no headings inside the card buttons', () => {
    render(<RecognitionWall issuers={issuers} items={items} label="Recognition" />)
    expect(screen.getByRole('button', { name: /All 3/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /TP 2/ })).toBeTruthy()
    expect(document.querySelectorAll('button.rcard')).toHaveLength(3)
    expect(document.querySelectorAll('.rcard h1, .rcard h2, .rcard h3, .rcard h4')).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: /UN 1/ }))
    expect(document.querySelectorAll('button.rcard')).toHaveLength(1)
    expect(screen.getByRole('button', { name: /UN 1/ }).getAttribute('aria-pressed')).toBe('true')
  })

  it('shows an empty state for no items and no filter for a single issuer', () => {
    const { unmount } = render(<RecognitionWall issuers={[]} items={[]} label="Recognition" />)
    expect(screen.getByText('No certificates to show.')).toBeTruthy()
    unmount()
    render(
      <RecognitionWall
        issuers={[{ key: 'tp', label: 'TP', count: 1 }]}
        items={[rec(1, 'tp', 'A')]}
        label="Recognition"
      />,
    )
    expect(screen.queryByRole('group', { name: /filter by issuer/i })).toBeNull()
  })
})

describe('Marquee', () => {
  const items = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ id: `c${i}`, label: `Client ${i}`, wide: i === 0 }))

  it('is a plain wrapped list below six clients, with no pause button', () => {
    render(<Marquee items={items(5)} label="Clients" />)
    expect(screen.getByRole('list', { name: 'Clients' })).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('hides every duplicate and filler copy from screen readers, text-only tiles included', () => {
    render(<Marquee items={items(7)} label="Clients" />)
    const group = screen.getByRole('group', { name: 'Clients' })
    // Each client name appears once for assistive tech (the visible, non-hidden copy).
    for (let i = 0; i < 7; i++) {
      const copies = [...group.querySelectorAll('.marquee__item')].filter(
        (el) => el.textContent === `Client ${i}` && !el.closest('[aria-hidden="true"]'),
      )
      expect(copies).toHaveLength(1)
    }
    expect(screen.getByRole('button', { name: 'Pause scrolling logos' })).toBeTruthy()
  })

  it('copes with one and with forty clients', () => {
    const { unmount } = render(<Marquee items={items(1)} label="Clients" />)
    expect(screen.getByRole('list', { name: 'Clients' })).toBeTruthy()
    unmount()
    render(<Marquee items={items(40)} label="Clients" />)
    expect(document.querySelectorAll('.marquee__row')).toHaveLength(2)
  })
})
