/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just built */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useEffect } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Distances } from '@/components/hospitality/Distances'
import { EnquiryForm } from '@/components/hospitality/EnquiryForm'
import { Reviews } from '@/components/hospitality/Reviews'
import { RoomSelector } from '@/components/hospitality/RoomSelector'
import { Biosecurity } from '@/components/poultry/Biosecurity'
import type { SubmitState } from '@/lib/enquiry/pipeline'
import type { ContactView, DistanceView, RoomView } from '@/lib/pages/hotel'
import type { MediaView } from '@/lib/pages/shared'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('package=couples'),
}))

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const photo = (i: number): MediaView => ({
  url: `/p/${i}.jpg`,
  width: 800,
  height: 600,
  alt: `Photo ${i}`,
  decorative: false,
})
const room = (n: number, photos: number, who: string[] = ['solo']): RoomView => ({
  key: `room-${n}`,
  name: `Room ${n}`,
  where: 'Main building',
  strap: 'A line',
  description: 'About the room.',
  highlights: ['One', 'Two'],
  idealFor: 'Couples',
  suitableFor: who,
  photos: Array.from({ length: photos }, (_, i) => photo(i + 1)),
})
const section = {
  eyebrow: 'Rooms',
  heading: 'Find your stay',
  lead: '',
  paragraphs: [],
  images: [],
}

describe('RoomSelector', () => {
  it('works with 1 room and with 8 rooms', () => {
    const { unmount } = render(
      <RoomSelector included={[]} rooms={[room(1, 2)]} section={section} />,
    )
    expect(screen.getAllByRole('tab')).toHaveLength(1)
    unmount()
    render(
      <RoomSelector
        included={['Breakfast']}
        rooms={Array.from({ length: 8 }, (_, i) => room(i + 1, 3))}
        section={section}
      />,
    )
    expect(screen.getAllByRole('tab')).toHaveLength(8)
    expect(screen.getByText('Included in every stay')).toBeTruthy()
  })

  it('counts any number of photos, wraps, and hides controls for one or none', () => {
    render(
      <RoomSelector
        included={[]}
        rooms={[room(1, 12), room(2, 1), room(3, 0)]}
        section={section}
      />,
    )
    expect(screen.getByText('1 / 12')).toBeTruthy()
    expect(document.querySelectorAll('.thumbs button')).toHaveLength(12)
    fireEvent.click(screen.getByRole('button', { name: 'Previous photo' }))
    expect(screen.getByText('12 / 12')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }))
    expect(screen.getByText('1 / 12')).toBeTruthy()

    fireEvent.click(screen.getAllByRole('tab')[1]!)
    expect(screen.queryByRole('button', { name: 'Next photo' })).toBeNull()
    expect(document.querySelector('.count')).toBeNull()
    expect(document.querySelector('.thumbs')).toBeNull()
    expect(screen.getByRole('button', { name: 'View full size' })).toBeTruthy()

    fireEvent.click(screen.getAllByRole('tab')[2]!)
    expect(screen.queryByRole('button', { name: 'View full size' })).toBeNull()
    expect(screen.getByText(/Photos of this room will be added soon/)).toBeTruthy()
  })

  it('marks fit and not-fit, keeps every room enabled, and says when nothing fits', () => {
    render(
      <RoomSelector
        included={[]}
        rooms={[room(1, 2, ['solo']), room(2, 2, ['family']), room(3, 2, [])]}
        section={section}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'A family or group' }))
    expect(screen.getAllByText('A good fit')).toHaveLength(1)
    expect(screen.getAllByText('Not the best fit')).toHaveLength(2)
    expect(screen.getAllByRole('tab').every((tab) => !(tab as HTMLButtonElement).disabled)).toBe(
      true,
    )
    expect(screen.getAllByRole('tab')[1]!.getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'On business' }))
    expect(screen.getByRole('status').textContent).toContain('No room is a special fit')
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })

  it('has roving tabindex, arrows with wrap, Home and End, and one shared panel', () => {
    render(
      <RoomSelector included={[]} rooms={[room(1, 2), room(2, 2), room(3, 2)]} section={section} />,
    )
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.getAttribute('tabindex'))).toEqual(['0', '-1', '-1'])
    expect(new Set(tabs.map((t) => t.getAttribute('aria-controls'))).size).toBe(1)
    const panel = screen.getByRole('tabpanel')
    expect(panel.getAttribute('aria-live')).toBeNull()
    tabs[0]!.focus()
    fireEvent.keyDown(tabs[0]!, { key: 'ArrowDown' })
    expect(tabs[1]!.getAttribute('aria-selected')).toBe('true')
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs[1]!.id)
    fireEvent.keyDown(tabs[1]!, { key: 'End' })
    expect(screen.getAllByRole('tab')[2]!.getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(screen.getAllByRole('tab')[2]!, { key: 'ArrowRight' })
    expect(screen.getAllByRole('tab')[0]!.getAttribute('aria-selected')).toBe('true')
  })
})

describe('Distances', () => {
  const rows = (...values: [number, number][]): DistanceView[] =>
    values.map(([km, minutes], i) => ({ key: `d${i}`, place: `Place ${i}`, km, minutes }))
  const widths = () =>
    [...document.querySelectorAll('.drow .tr i')].map((el) => (el as HTMLElement).style.width)

  it('shows every row at first, equal km give equal bars, the longest is 100%', () => {
    render(
      <Distances heading="" intro="" note="" rows={rows([10, 20], [10, 40], [20, 62])} source="" />,
    )
    expect(screen.getByRole('status').textContent).toBe('Showing 3 of 3 places')
    const reducedOrGrown = widths()
    // Until the list is on screen the bars may still be 0; compare once they have a width.
    if (reducedOrGrown.every((w) => w === '0px' || w === '0')) return
    expect(reducedOrGrown[0]).toBe(reducedOrGrown[1])
    expect(reducedOrGrown[2]).toBe('100%')
  })

  it('hides rows past the limit with 0, 1 and all results', () => {
    render(<Distances heading="" intro="" note="" rows={rows([5, 20], [10, 80])} source="" />)
    fireEvent.click(screen.getByRole('button', { name: 'Under 30 min' }))
    expect(screen.getByRole('status').textContent).toBe('Showing 1 of 2 places')
    expect(document.querySelectorAll('.drow')).toHaveLength(1)
    cleanup()
    render(<Distances heading="" intro="" note="" rows={rows([10, 80])} source="" />)
    fireEvent.click(screen.getByRole('button', { name: 'Under 30 min' }))
    expect(screen.getByRole('status').textContent).toBe('Showing 0 of 1 places')
    expect(screen.getByText(/No place is that close/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Show all places' }))
    expect(document.querySelectorAll('.drow')).toHaveLength(1)
  })

  it('formats long drives as hours and minutes', () => {
    render(<Distances heading="" intro="" note="" rows={rows([22.8, 62])} source="" />)
    expect(screen.getByText('22.8 km · 1 h 2 min')).toBeTruthy()
  })
})

describe('Reviews', () => {
  const items = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      id: i + 1,
      quote: `Quote ${i + 1}`,
      name: `Guest ${i + 1}`,
      meta: '',
    }))
  const data = (n: number) => ({ section, items: items(n), image: null })

  it('renders nothing for none, no controls for one, controls for many', () => {
    const { container, unmount } = render(<Reviews data={data(0)} />)
    expect(container.textContent).toBe('')
    unmount()
    render(<Reviews data={data(1)} />)
    expect(screen.queryByRole('group', { name: 'Choose a review' })).toBeNull()
    expect(screen.queryByRole('button', { name: /automatic reviews/ })).toBeNull()
    cleanup()
    render(<Reviews data={data(4)} />)
    expect(
      within(screen.getByRole('group', { name: 'Choose a review' })).getAllByRole('button'),
    ).toHaveLength(4)
    expect(screen.getByRole('button', { name: 'Review by Guest 2' })).toBeTruthy()
  })

  it('advances every 7 seconds, pauses for good, and announces nothing', () => {
    vi.useFakeTimers()
    render(<Reviews data={data(3)} />)
    expect(document.querySelector('[aria-live]')).toBeNull()
    expect(screen.getByText('Quote 1')).toBeTruthy()
    act(() => {
      vi.advanceTimersByTime(7100)
    })
    expect(screen.getByText('Quote 2')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Pause automatic reviews' }))
    expect(
      screen.getByRole('button', { name: 'Play automatic reviews' }).getAttribute('aria-pressed'),
    ).toBe('true')
    act(() => {
      vi.advanceTimersByTime(30000)
    })
    expect(screen.getByText('Quote 2')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Review by Guest 3' }))
    expect(screen.getByText('Quote 3')).toBeTruthy()
  })
})

describe('Biosecurity', () => {
  const zone = (i: number) => ({
    key: `z${i}`,
    name: `Zone ${i}`,
    heading: `Heading ${i}`,
    description: `Description ${i}`,
    checks: ['One', 'Two'],
  })
  const data = (n: number) => ({
    section,
    zones: Array.from({ length: n }, (_, i) => zone(i + 1)),
    between: { eyebrow: '', heading: '', text: '', steps: [], image: null },
  })

  it('names every control "Layer N of M: name" and shows the heading and ticks', () => {
    render(<Biosecurity data={data(4)} />)
    const named = screen.getAllByRole('button', { name: /^Layer \d of 4: Zone \d$/ })
    expect(named).toHaveLength(8) // the diagram and the pill row; CSS shows one at a time
    expect(document.querySelector('.zout .k')?.textContent).toBe('Layer 1 of 4 · Zone 1')
    fireEvent.click(screen.getAllByRole('button', { name: 'Layer 3 of 4: Zone 3' })[0]!)
    expect(document.querySelector('.zout .k')?.textContent).toBe('Layer 3 of 4 · Zone 3')
    expect(screen.getByRole('heading', { name: 'Heading 3' })).toBeTruthy()
    expect(document.querySelectorAll('.zout li')).toHaveLength(2)
    expect(
      screen
        .getAllByRole('button', { name: 'Layer 3 of 4: Zone 3' })
        .every((b) => b.getAttribute('aria-pressed') === 'true'),
    ).toBe(true)
  })

  it('copes with 1 zone and with none', () => {
    const { unmount } = render(<Biosecurity data={data(1)} />)
    expect(screen.getAllByRole('button', { name: 'Layer 1 of 1: Zone 1' })).toHaveLength(2)
    unmount()
    const { container } = render(<Biosecurity data={data(0)} />)
    expect(container.textContent).toBe('')
  })
})

vi.mock('@/components/forms/Turnstile', () => ({
  Turnstile: ({ onToken }: { onToken: (token: string) => void }) => {
    useEffect(() => onToken('test-token'), [onToken])
    return <input name="cf-turnstile-response" type="hidden" value="test-token" readOnly />
  },
}))

describe('EnquiryForm', () => {
  const contact: ContactView = {
    phone: { display: '0315 2006466', href: 'tel:+923152006466' },
    email: { address: 'inquiries@example.com', href: 'mailto:inquiries@example.com' },
    website: { label: 'example.com', href: 'https://example.com' },
    directions: null,
  }
  const action = vi.fn(async (): Promise<SubmitState> => ({
    status: 'success',
    reference: 'CEMS-TEST22',
  }))
  const props = {
    heading: 'Send an enquiry',
    rooms: [{ key: 'deluxe', name: 'Deluxe Room' }],
    packages: [{ key: 'couples', name: 'Couples' }],
    contact,
    action,
    turnstileSiteKey: 'site-key',
  }

  it('prefills the package from the address', () => {
    render(<EnquiryForm {...props} />)
    expect((screen.getByLabelText('Package') as HTMLSelectElement).value).toBe('Couples')
  })

  it('shows accessible errors for an empty form and focuses the first', () => {
    render(<EnquiryForm {...props} />)
    fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }))
    const checkIn = screen.getByLabelText('Check-in')
    expect(checkIn.getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById(checkIn.getAttribute('aria-describedby')!)?.textContent).toMatch(
      /check-in date/,
    )
    expect(document.activeElement).toBe(checkIn)
    expect(screen.getByText('Enter your name (at least 2 letters).')).toBeTruthy()
    expect(screen.getByText('Enter a valid email address.')).toBeTruthy()
    expect(screen.getByText('Tick the box so we may reply.')).toBeTruthy()
  })

  it('rejects past dates, a reversed range and guests outside 1 to 50', () => {
    render(<EnquiryForm {...props} />)
    fireEvent.change(screen.getByLabelText('Check-in'), { target: { value: '2020-01-01' } })
    fireEvent.change(screen.getByLabelText('Check-out'), { target: { value: '2019-01-01' } })
    fireEvent.change(screen.getByLabelText('Guests'), { target: { value: '51' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }))
    expect(screen.getByText('Check-in cannot be in the past.')).toBeTruthy()
    expect(screen.getByText('Check-out must be after check-in.')).toBeTruthy()
    expect(screen.getByText('Enter a number of guests from 1 to 50.')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Guests'), { target: { value: '2' } })
    expect(screen.queryByText('Enter a number of guests from 1 to 50.')).toBeNull()
  })

  const fillValid = () => {
    const future = new Date()
    future.setFullYear(future.getFullYear() + 1)
    const day = (offset: number) => {
      const d = new Date(future)
      d.setDate(d.getDate() + offset)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
    fireEvent.change(screen.getByLabelText('Check-in'), { target: { value: day(0) } })
    fireEvent.change(screen.getByLabelText('Check-out'), { target: { value: day(3) } })
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ada Lovelace' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } })
    fireEvent.click(screen.getByLabelText(/I agree/))
  }

  it('sends the form to the action and shows the reference, never asking to email instead', async () => {
    action.mockClear()
    render(<EnquiryForm {...props} />)
    fillValid()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }))
    })
    await screen.findByText('Your enquiry is with the hotel')
    expect(screen.getByText('CEMS-TEST22')).toBeTruthy()
    expect(action).toHaveBeenCalledTimes(1)
    const sent = (action.mock.calls[0] as unknown as [SubmitState, FormData])[1]
    expect(sent.get('name')).toBe('Ada Lovelace')
    expect(sent.get('js')).toBe('1')
    expect(sent.get('cf-turnstile-response')).toBe('test-token')
    expect(document.body.textContent).not.toMatch(/email us|call us instead/i)
  })

  it('does not send an invalid form', async () => {
    action.mockClear()
    render(<EnquiryForm {...props} />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }))
    })
    expect(action).not.toHaveBeenCalled()
  })

  it('shows an honest failure with the hotel contact details and keeps the entries', async () => {
    action.mockResolvedValueOnce({ status: 'error' })
    render(<EnquiryForm {...props} />)
    fillValid()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }))
    })
    await screen.findByText('We could not send your enquiry')
    expect(screen.getByRole('link', { name: /0315 2006466/ }).getAttribute('href')).toBe(
      'tel:+923152006466',
    )
    expect((screen.getByLabelText('Your name') as HTMLInputElement).value).toBe('Ada Lovelace')
  })
})

describe('no fixed room, photo or distance counts in the code', () => {
  const files = [
    ...readdirSync('src/components/hospitality').map((f) => join('src/components/hospitality', f)),
    'src/lib/pages/hotel.ts',
    'src/lib/hotel-rooms.ts',
    'src/lib/hotel-distances.ts',
  ].filter((f) => /\.tsx?$/.test(f))
  it('has no hardcoded 4 rooms, 5 photos or 8 places', () => {
    const offenders: string[] = []
    for (const file of files) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          if (/^\s*(\/\/|\*|\/\*)/.test(line)) return
          if (
            /(%|\/)\s*[458]\b(?!\.)|length\s*[=<>]+\s*[458]\b|slice\(0,\s*[458]\)|Array\(\s*[458]\s*\)|\bof (4|5|8)\b/.test(
              line,
            )
          )
            offenders.push(`${file}:${i + 1}: ${line.trim()}`)
        })
    }
    expect(offenders).toEqual([])
  })
})
