'use client'

import { useId, useMemo, useRef, useState } from 'react'

import { trackEvent } from '@/lib/analytics'
import { LiveRegion } from '@/components/ui/LiveRegion'
import { Button } from '@/components/ui/primitives'
import {
  calcSolar,
  estimateQuery,
  formatSolar,
  noteWithYield,
  panelTiles,
  validateUsage,
} from '@/lib/solar'
import type { BusinessPageData } from '@/lib/pages/business'

import { Head } from './Head'
import { LABELS } from './labels'

type EstimatorData = NonNullable<BusinessPageData['estimator']>

/**
 * Solar estimator. Every constant (yield, panel size, presets, covers, limits) comes from the
 * `solar-estimator` global. Typing updates the numbers as soon as the value is valid; a message
 * and the clamped value appear when the field is left. The result is announced once per commit
 * (preset, cover, leaving the field, releasing the slider), never on every tick.
 */
export function Estimator({ data }: { data: EstimatorData }) {
  const uid = useId()
  const { config, presets, covers, slider } = data
  const firstPreset = presets.find((p) => p.isDefault) ?? presets[0]
  const firstCover = covers.find((c) => c.isDefault) ?? covers[0]

  const [valid, setValid] = useState(firstPreset?.monthlyKwh ?? config.inputMin)
  const [text, setText] = useState(String(firstPreset?.monthlyKwh ?? config.inputMin))
  const [presetKey, setPresetKey] = useState<string | null>(firstPreset?.key ?? null)
  const [coverIndex, setCoverIndex] = useState(
    Math.max(0, firstCover ? covers.indexOf(firstCover) : 0),
  )
  const [message, setMessage] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const used = useRef(false)

  const cover = covers[coverIndex] ?? firstCover
  const result = useMemo(
    () => calcSolar(valid, cover?.fraction ?? 1, config),
    [valid, cover, config],
  )
  const shown = formatSolar(result)
  const tiles = panelTiles(result.panels)

  const announce = (usage: number, fraction: number) => {
    const r = formatSolar(calcSolar(usage, fraction, config))
    setAnnouncement(
      `Estimate: ${r.kw} kW, ${r.panels} panels, ${r.generation} kWh a year, ${r.co2} tonnes of CO2 saved a year.`,
    )
  }

  if (!firstPreset || !cover) return null

  const onType = (value: string) => {
    setText(value)
    setPresetKey(null)
    const check = validateUsage(value, config)
    // Update the numbers only for a value that is fine as typed; messages wait until the field is left.
    if (check.value !== null && check.message === null) {
      setValid(check.value)
      setMessage(null)
    }
  }

  const commitText = () => {
    const check = validateUsage(text, config)
    setMessage(check.message)
    if (check.value !== null) {
      setValid(check.value)
      setText(String(check.value))
      announce(check.value, cover.fraction)
    }
  }

  const sliderValue = Math.min(Math.max(valid, slider.min), slider.max)
  const commitSlider = () => announce(valid, cover.fraction)

  return (
    <section aria-labelledby="estimate-h" className="band band--grey" id={data.id}>
      <div className="wrap">
        <Head
          id="estimate-h"
          section={{ eyebrow: data.eyebrow, heading: data.heading, lead: data.lead }}
        />
        <div
          className="est"
          onChangeCapture={() => {
            // First change only: the estimator was used (no values are sent).
            if (used.current) return
            used.current = true
            void trackEvent('estimator_used')
          }}
        >
          <div className="est__controls">
            <fieldset className="est__group">
              <legend>{LABELS.estimator.building}</legend>
              <div className="est__buttons">
                {presets.map((preset) => (
                  <button
                    key={preset.key}
                    aria-pressed={presetKey === preset.key}
                    className="chip"
                    type="button"
                    onClick={() => {
                      setPresetKey(preset.key)
                      setValid(preset.monthlyKwh)
                      setText(String(preset.monthlyKwh))
                      setMessage(null)
                      announce(preset.monthlyKwh, cover.fraction)
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="est__field">
              <label htmlFor={`${uid}-range`}>{LABELS.estimator.monthlyRange}</label>
              <input
                id={`${uid}-range`}
                className="est__range"
                max={slider.max}
                min={slider.min}
                step={slider.step}
                type="range"
                value={sliderValue}
                onBlur={commitSlider}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  setValid(next)
                  setText(String(next))
                  setPresetKey(null)
                  setMessage(null)
                }}
                onKeyUp={commitSlider}
                onPointerUp={commitSlider}
              />
            </div>

            <div className="est__field">
              <label htmlFor={`${uid}-kwh`}>{LABELS.estimator.monthlyKwh}</label>
              <input
                id={`${uid}-kwh`}
                aria-describedby={message ? `${uid}-msg` : undefined}
                aria-invalid={message ? true : undefined}
                className="est__number"
                inputMode="numeric"
                type="text"
                value={text}
                onBlur={commitText}
                onChange={(event) => onType(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    commitText()
                  }
                }}
              />
              {message ? (
                <p className="est__msg" id={`${uid}-msg`}>
                  {message}
                </p>
              ) : null}
            </div>

            <fieldset className="est__group">
              <legend>{LABELS.estimator.cover}</legend>
              <div className="est__buttons">
                {covers.map((option, i) => (
                  <button
                    key={option.label}
                    aria-pressed={coverIndex === i}
                    className="chip"
                    type="button"
                    onClick={() => {
                      setCoverIndex(i)
                      announce(valid, option.fraction)
                    }}
                  >
                    {option.label} ({Math.round(option.fraction * 100)}%)
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="est__results">
            <dl className="est__grid">
              <div>
                <dd>{shown.kw}</dd>
                <dt>{LABELS.estimator.kw}</dt>
              </div>
              <div>
                <dd>{shown.panels}</dd>
                <dt>{LABELS.estimator.panels}</dt>
              </div>
              <div>
                <dd>{shown.area}</dd>
                <dt>{LABELS.estimator.area}</dt>
              </div>
              <div>
                <dd>{shown.generation}</dd>
                <dt>{LABELS.estimator.generation}</dt>
              </div>
              <div>
                <dd>{shown.co2}</dd>
                <dt>{LABELS.estimator.co2}</dt>
              </div>
              <div>
                <dd>{shown.trees}</dd>
                <dt>{LABELS.estimator.trees}</dt>
              </div>
              <div>
                <dd>{shown.share}</dd>
                <dt>{LABELS.estimator.share}</dt>
              </div>
            </dl>
            <div aria-hidden="true" className="est__panels">
              {Array.from({ length: tiles.shown }, (_, i) => (
                <i key={i} />
              ))}
              {tiles.more > 0 ? <em>+ {tiles.more.toLocaleString('en-US')} more</em> : null}
            </div>
            <p className="est__note">{noteWithYield(data.note, config.yieldKwhPerKwYear)}</p>
            {data.ctaLabel ? (
              <Button href={`/contact?${estimateQuery(result)}`}>{data.ctaLabel}</Button>
            ) : null}
          </div>
        </div>
        <LiveRegion message={announcement} />
      </div>
    </section>
  )
}
