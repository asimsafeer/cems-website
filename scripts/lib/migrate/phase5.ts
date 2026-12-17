/* eslint-disable @typescript-eslint/no-explicit-any -- prototype data is untyped by nature */
/**
 * Phase 5 additions to the business import: figures bound to the Stats global, the totals under the
 * photos, the extra map figure, Gantt and gallery point lists, and the O&M story copy. Pure and
 * tested. A database that already holds the Phase 3 import gets these by running
 * `pnpm migrate:content` again after `payload migrate` (the importer is idempotent).
 */
import { NUMERIC_PATTERN } from '@/fields/figure'

import type { Kind } from './data'

type Figure = { value?: string; suffix?: string; label?: string; stat?: string }

/**
 * BRT figures are bound to the Stats global so they are edited once and can never drift from the
 * approved wording. The caption typed on the page stays (it says "by the end of 2024").
 * Matches by the number and unit as the prototype wrote them.
 */
const BRT_BY_NUMBER: { value: string; suffix?: string; stat: string }[] = [
  { value: '300', suffix: 'M+', stat: 'brt-journeys' },
  { value: '86.5', suffix: 'M', stat: 'brt-journeys-2024' },
  { value: '345', suffix: 'K+', stat: 'brt-commuters' },
  { value: '345,000', suffix: '+', stat: 'brt-commuters' },
]

export function bindBrtStat(kind: Kind, row: Figure): Figure {
  if (kind !== 'om') return row
  const hit = BRT_BY_NUMBER.find(
    (b) => b.value === row.value && (b.suffix ?? '') === (row.suffix ?? ''),
  )
  if (hit) return { stat: hit.stat, label: row.label }
  // "250 CEMS staff on the BRT": a count, matched by the caption, not by the bare number.
  if (row.value === '250' && /staff|jobs/i.test(row.label ?? ''))
    return { stat: 'brt-staff', label: row.label }
  return row
}

/** "The O&M intro must say the 300M+ is through the end of 2024" (global content rule). */
export function fixOmLead(kind: Kind, lead: string | undefined): string | undefined {
  if (kind !== 'om' || !lead) return lead
  if (/end of 2024/i.test(lead)) return lead
  return lead.replace(
    /more than 300M\+? journeys\.?/i,
    'more than 300M journeys by the end of 2024.',
  )
}

/** Totals row under the photos. The prototype wrote these inside its page script, not in its data. */
export function mediaTotals(kind: Kind, D: Record<string, any>): any[] {
  if (kind === 'energy')
    return [
      { source: 'sumKw', suffix: ' kW', label: 'installed at our own sites' },
      { source: 'siteCount', label: 'sites: two poultry farms and a hotel' },
      { source: 'typed', value: '2024', label: 'first systems switched on' },
    ]
  if (kind === 'mep')
    return [
      { source: 'typed', value: '17', label: 'hospitals and medical complexes' },
      { source: 'typed', value: '8', label: 'hydropower plants' },
      { source: 'typed', value: '13', label: 'malls, towers and showrooms' },
    ]
  if (kind === 'om')
    return (D.total as [string, string][]).map(([text, label]) => {
      // "300M+", "3 of 3", "250"
      const plain = /^(\d[\d,.]*)(.*)$/.exec(text.trim())
      const value = plain?.[1] ?? ''
      const suffix = (plain?.[2] ?? '').trim()
      const row = bindBrtStat(kind, { value, suffix: suffix || undefined, label })
      if (row.stat) return { source: 'typed', ...row }
      if (!NUMERIC_PATTERN.test(value)) throw new Error(`O&M total "${text}" is not a number`)
      return { source: 'typed', value, ...(suffix ? { suffix: ` ${suffix}` } : {}), label }
    })
  return []
}

/** Extra figure beside the Energy map. The prototype typed it into the page script. */
export const extraMapStats = (kind: Kind): { value: string; label: string }[] =>
  kind === 'energy' ? [{ value: '49', label: 'refugee villages' }] : []

/** Gantt rows: `[label, start, end, barText, summary, points[]]` with decimal years. */
export function ganttRows(
  rows: [string, number, number, string, string, string[]][],
  toDate: (decimal: number) => string,
) {
  return rows.map(([label, start, end, barText, summary, points]) => ({
    label,
    barText,
    scope: summary,
    points: points.map((text) => ({ text })),
    start: toDate(start),
    end: toDate(end),
  }))
}

/** The O&M gallery "What we do" list. */
export const galleryPoints = (list: string[] | undefined) => (list ?? []).map((text) => ({ text }))

/** The O&M story switch gets its own heading group; the prototype's section id is `story`. */
export const OM_STORY_SECTION = 'story'
