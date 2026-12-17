'use client'

import { useState } from 'react'

import { Head } from '@/components/business/Head'
import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { layerHeading, layerInsets, layerLabel } from '@/lib/biosecurity'
import type { PoultryPageData } from '@/lib/pages/poultry'

import { POULTRY_UI } from './labels'

/**
 * Four nested layers around a flock. ONE control set at a time: the nested diagram on wide screens,
 * the same choices as a pill row below 700px (the other is `display:none`, so it is out of the Tab
 * order and the accessibility tree). Later layers come later in the DOM, so they sit on top.
 */
export function Biosecurity({ data }: { data: NonNullable<PoultryPageData['biosecurity']> }) {
  const { section, zones, between } = data
  const [selected, setSelected] = useState(0)
  const count = zones.length
  const zone = zones[Math.min(selected, count - 1)]
  const insets = layerInsets(count)
  if (!zone) return null

  return (
    <Band aria-labelledby="biosecurity-h" id="biosecurity" tone="grey">
      <Head id="biosecurity-h" section={section} />
      <div className="bio">
        <div>
          <div aria-label={POULTRY_UI.biosecurityLayers} className="zones" role="group">
            {zones.map((z, i) => {
              const inset = insets[i]
              return (
                <button
                  key={z.key}
                  aria-label={layerLabel(i, count, z.name)}
                  aria-pressed={i === selected}
                  className={['zn', i === count - 1 && count > 1 ? 'zn--core' : '']
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    inset: inset
                      ? `${inset.top}% ${inset.side}% ${inset.bottom}% ${inset.side}%`
                      : 0,
                  }}
                  type="button"
                  onClick={() => setSelected(i)}
                >
                  <span aria-hidden="true" className="zl">
                    <i />
                    <span className="zl__name">{z.name}</span>
                  </span>
                  {i === count - 1 && count > 1 ? (
                    <svg aria-hidden="true" className="chick" focusable="false" viewBox="0 0 64 64">
                      <ellipse className="chick__body" cx="34" cy="40" rx="18" ry="14" />
                      <circle className="chick__body" cx="22" cy="24" r="11" />
                      <circle className="chick__eye" cx="19" cy="22" r="2" />
                      <path className="chick__beak" d="M10 25 L4 27 L10 29 Z" />
                    </svg>
                  ) : null}
                </button>
              )
            })}
          </div>
          <div aria-label={POULTRY_UI.chooseLayer} className="znav" role="group">
            {zones.map((z, i) => (
              <button
                key={z.key}
                aria-label={layerLabel(i, count, z.name)}
                aria-pressed={i === selected}
                type="button"
                onClick={() => setSelected(i)}
              >
                {z.name}
              </button>
            ))}
          </div>
        </div>
        <div className="zout">
          <span aria-live="polite" className="k">
            {layerHeading(selected, count, zone.name)}
          </span>
          {zone.heading ? <h3>{zone.heading}</h3> : null}
          <p>{zone.description}</p>
          {zone.checks.length > 0 ? (
            <ul className="tick">
              {zone.checks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      {between.steps.length > 0 ? (
        <div className="between">
          {between.image ? (
            <div className="bimg">
              <Media media={between.image} sizes="(min-width: 900px) 300px, 90vw" />
            </div>
          ) : null}
          <div>
            {between.eyebrow ? <span className="eyebrow">{between.eyebrow}</span> : null}
            {between.heading ? <h3>{between.heading}</h3> : null}
            {between.text ? <p className="between__text">{between.text}</p> : null}
            <ol className="steps4">
              {between.steps.map((step, i) => (
                <li key={step.title}>
                  <b>
                    {i + 1}. {step.title}
                  </b>
                  {step.text ? <span>{step.text}</span> : null}
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}
    </Band>
  )
}
