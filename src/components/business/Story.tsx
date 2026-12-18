'use client'

import { useEffect, useRef, useState } from 'react'

import { LiveRegion } from '@/components/ui/LiveRegion'
import { Band } from '@/components/ui/primitives'
import type { ContractView, StoryYear } from '@/lib/pages/business'
import type { SectionView } from '@/lib/pages/shared'
import { useOnScreen, useReducedMotion } from '@/lib/useMotion'

import { Head } from './Head'

const COG = (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 30 30">
    <circle cx="15" cy="15" r="9" />
    <path d="M15 2v5M15 23v5M2 15h5M23 15h5M5.8 5.8l3.5 3.5M20.7 20.7l3.5 3.5M24.2 5.8l-3.5 3.5M9.3 20.7l-3.5 3.5" />
  </svg>
)

/** The pill for a contract in a year: the field is named after the year ("pill2020"). */
export const pillFor = (contract: ContractView, year: number): string => {
  const pills = contract as unknown as Record<string, string>
  return pills[`pill${year}`] ?? ''
}

/**
 * "One contract in 2020. All three in 2026." A switch between the years: how many of the three
 * contracts CEMS held (cogs), the contract cards with their pill for that year, and the story.
 * It moves on to the last year by itself once, when it first scrolls into view, but only if the
 * visitor has not touched it and has not asked for reduced motion. The change is announced only
 * when the visitor makes it.
 */
export function Story({
  story,
}: {
  story: { section: SectionView; years: StoryYear[]; contracts: ContractView[] }
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const onScreen = useOnScreen(rootRef, 0.5)
  const [index, setIndex] = useState(0)
  const [touched, setTouched] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const autoDone = useRef(false)

  const count = story.years.length
  useEffect(() => {
    if (!onScreen || touched || reduced || autoDone.current || count < 2) return
    const timer = window.setTimeout(() => {
      autoDone.current = true
      setIndex(count - 1)
    }, 1400)
    return () => window.clearTimeout(timer)
  }, [onScreen, touched, reduced, count])

  const current: StoryYear | undefined = story.years[Math.min(index, count - 1)]
  if (!current) return null

  const choose = (i: number) => {
    setTouched(true)
    autoDone.current = true
    setIndex(i)
    const year = story.years[i]
    if (year) setAnnouncement(`${year.year}: ${year.held} of ${year.of} contracts. ${year.heading}`)
  }

  return (
    <Band aria-labelledby="story-h" id="story">
      <Head id="story-h" section={story.section} />
      <div ref={rootRef} className="story">
        <div aria-label={story.section.heading || 'Year'} className="story__switch" role="group">
          {story.years.map((year, i) => (
            <button
              key={year.year}
              aria-pressed={i === index}
              className="chip"
              type="button"
              onClick={() => choose(i)}
            >
              {year.year}
            </button>
          ))}
        </div>
        <div className="story__held">
          <ul aria-hidden="true" className="story__cogs">
            {Array.from({ length: current.of }, (_, i) => (
              <li key={i} data-on={i < current.held ? 'true' : 'false'}>
                {COG}
              </li>
            ))}
          </ul>
          <div className="story__fig">
            <span className="fig__value">
              {current.held}
              <i className="fig__suffix"> of {current.of}</i>
            </span>
            <span className="fig__label">contracts held in {current.year}</span>
          </div>
        </div>
        <ul className="story__contracts">
          {story.contracts.map((contract) => {
            const pill = pillFor(contract, current.year)
            return (
              <li key={contract.key} data-held={pill ? 'true' : 'false'}>
                <h3>{contract.name}</h3>
                {contract.scope ? <p>{contract.scope}</p> : null}
                {pill ? <span className="pill pill--accent">{pill}</span> : null}
              </li>
            )
          })}
        </ul>
        <div className="story__text">
          {current.heading ? <h3>{current.heading}</h3> : null}
          {current.text
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
        </div>
      </div>
      <LiveRegion message={announcement} />
    </Band>
  )
}
