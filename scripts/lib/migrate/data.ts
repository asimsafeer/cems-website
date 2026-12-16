/** Loads what scripts/extract-prototype.ts and scripts/optimise-images.ts wrote under scripts/out. */
import fs from 'node:fs'
import path from 'node:path'

import type { MediaRecord } from '../mediaManifest'

export const OUT = path.resolve(import.meta.dirname, '../../out')

export function raw<T = unknown>(page: string, name: string): T {
  return JSON.parse(fs.readFileSync(path.join(OUT, `raw/${page}.${name}.json`), 'utf8')) as T
}

export type District = { id: string; name: string; p: string; cx: number; cy: number; d: string }
export const districts = () =>
  JSON.parse(fs.readFileSync(path.join(OUT, 'districts.json'), 'utf8')) as District[]

export const copy = () =>
  JSON.parse(fs.readFileSync(path.join(OUT, 'copy.json'), 'utf8')) as Record<
    string,
    {
      sections: {
        id: string
        eyebrow?: string
        heading?: string
        lead?: string
        paragraphs: string[]
        subheadings: string[]
        listItems: string[]
        buttons: { text: string; href: string }[]
        links: { text: string; href: string }[]
        figures: { value: string; suffix: string; label: string }[]
      }[]
      selectors: Record<string, string | string[]>
      script: { id: string; text: string; template: string; items?: string[] }[]
    }
  >

export const mediaManifest = () =>
  JSON.parse(fs.readFileSync(path.join(OUT, 'media-manifest.json'), 'utf8')) as MediaRecord[]

/** The business a prototype label or short id stands for. */
export const BUSINESS_KINDS = ['energy', 'mep', 'om', 'hospitality', 'poultry'] as const
export type Kind = (typeof BUSINESS_KINDS)[number]

const LABELS: Record<string, Kind> = {
  energy: 'energy',
  en: 'energy',
  'cems energy': 'energy',
  mep: 'mep',
  'cems mep': 'mep',
  om: 'om',
  'o&m': 'om',
  'cems o&m': 'om',
  hospitality: 'hospitality',
  ho: 'hospitality',
  'cems hospitality': 'hospitality',
  'florid hotel kalam': 'hospitality',
  poultry: 'poultry',
  po: 'poultry',
  'cems poultry': 'poultry',
}

export function kindOf(label: string | null | undefined): Kind | null {
  const key = (label ?? '').trim().toLowerCase()
  if (!key) return null
  const kind = LABELS[key]
  if (!kind) throw new Error(`Unknown business label "${label}"`)
  return kind
}
