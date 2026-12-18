'use client'

import { type KeyboardEvent, useId, useRef, useState } from 'react'

import { Band } from '@/components/ui/primitives'
import { nextTabIndex } from '@/lib/rovingTabs'
import type { StepView } from '@/lib/pages/business'
import type { SectionView } from '@/lib/pages/shared'

import { Head } from './Head'
import { LABELS } from './labels'

/** Width of the progress bar for step `index` of `count`: 80 * i / (n - 1) percent, 0 for one step. */
export const progressWidth = (index: number, count: number): number =>
  count > 1 ? (80 * index) / (count - 1) : 0

/**
 * The approach as a row of stages (a vertical stack at 800px and below). Tabs pattern: arrows,
 * Home and End, roving tabindex, each tab controls the one panel. Earlier stages are marked done.
 */
export function Stepper({ section, steps }: { section: SectionView; steps: StepView[] }) {
  const base = useId()
  const [index, setIndex] = useState(0)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  if (steps.length === 0) return null
  const active = Math.min(index, steps.length - 1)
  const step = steps[active]
  if (!step) return null

  const onKeyDown = (event: KeyboardEvent) => {
    // Up and Down mean the same as Left and Right: the row becomes a column on small screens.
    const key =
      event.key === 'ArrowDown' ? 'ArrowRight' : event.key === 'ArrowUp' ? 'ArrowLeft' : event.key
    const target = nextTabIndex(active, steps.length, key, 'horizontal')
    if (target === null) return
    event.preventDefault()
    setIndex(target)
    refs.current[target]?.focus()
  }

  return (
    <Band aria-labelledby="approach-h" id="approach" tone="dark">
      <Head id="approach-h" section={section} />
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- the tabs inside are the focusable elements (roving tabindex) */}
      <div
        aria-label={LABELS.approachStages}
        className="steps"
        role="tablist"
        onKeyDown={onKeyDown}
      >
        <div aria-hidden="true" className="steps__bar">
          <span style={{ width: `${progressWidth(active, steps.length)}%` }} />
        </div>
        {steps.map((s, i) => (
          <button
            key={s.title}
            ref={(el) => {
              refs.current[i] = el
            }}
            aria-controls={`${base}-panel`}
            aria-selected={i === active}
            className="step"
            data-done={i < active ? 'true' : 'false'}
            id={`${base}-tab-${i}`}
            role="tab"
            tabIndex={i === active ? 0 : -1}
            type="button"
            onClick={() => setIndex(i)}
          >
            <span aria-hidden="true" className="step__n">
              {i + 1}
            </span>
            <b>{s.title}</b>
          </button>
        ))}
      </div>
      <div
        aria-labelledby={`${base}-tab-${active}`}
        className="stepout"
        id={`${base}-panel`}
        role="tabpanel"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WAI-ARIA tabs: a panel without focusable content is tabbable
        tabIndex={0}
      >
        <div>
          <span className="eyebrow">{LABELS.stage(active + 1, steps.length)}</span>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
          {step.example ? (
            <p className="eg">
              <b>{LABELS.example}</b> {step.example}
            </p>
          ) : null}
        </div>
        {step.bullets.length > 0 ? (
          <ul className="tick">
            {step.bullets.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </Band>
  )
}
