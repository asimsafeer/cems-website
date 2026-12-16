/**
 * The prototype stores most lists as positional tuples. Each parser here names the positions and
 * checks the shape with zod, so a changed prototype fails loudly instead of shifting fields.
 * One example per collection is covered by tests/int/migrate-tuples.int.spec.ts.
 */
import { z } from 'zod'

import { kindOf, type Kind } from './data'

const str = z.string()
const strs = z.array(z.string())
const bit = z.union([z.literal(0), z.literal(1)])

/** `LOC` (About): [name, province, districtIds, highlights] */
export const parseLocation = (row: unknown) => {
  const [name, province, districts, highlights] = z.tuple([str, str, strs, strs]).parse(row)
  return { name, province, districts, highlights }
}

/** `MS` (About): [year, title, text, business label or "", major] */
export const parseMilestone = (row: unknown) => {
  const [year, title, text, business, major] = z.tuple([str, str, str, str, bit]).parse(row)
  return { year, title, text, business: kindOf(business), major: major === 1 }
}

/** Business `journey`: [year, title, text, tag, major] (the tag is a service label, not a business). */
export const parseJourneyItem = (row: unknown) => {
  const [year, title, text, tag, major] = z.tuple([str, str, str, str, bit]).parse(row)
  return { year, title, text, tag: tag || null, major: major === 1 }
}

/** First four digits of a year text such as "2023–24" or "2020" (for ordering). */
export const sortYearOf = (year: string): number => {
  const found = /\d{4}/.exec(year)
  if (!found) throw new Error(`No year in "${year}"`)
  return Number(found[0])
}

/** `LOGOS`: [id, name]; `WORDMARKS`: name */
export const parseLogo = (row: unknown) => {
  const [id, name] = z.tuple([str, str]).parse(row)
  return { id, name }
}

/** Home `SDGS`: [number, name] */
export const parseGoal = (row: unknown) => {
  const [number, name] = z.tuple([z.number().int().min(1).max(17), str]).parse(row)
  return { number, name }
}

/** About `SDG`: [number, name, colour, contribution, business id] */
export const parseGoalContribution = (row: unknown) => {
  const [number, name, colour, text, business] = z
    .tuple([z.number().int(), str, z.string().regex(/^#[0-9A-Fa-f]{6}$/), str, str])
    .parse(row)
  return { number, name, colour, text, business: kindOf(business) as Kind }
}

const unitSchema = z.object({
  id: str,
  d: str,
  g: z.enum(['biz', 'corp']),
  n: str,
  short: str.optional(),
  c: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  logo: str.optional(),
  icon: str.optional(),
  head: str,
  role: str,
  team: z.array(z.tuple([str, str])),
  staff: z.tuple([z.number().int(), str]).optional(),
})

/** `UNITS` entry (an object, with team members as [name, title] pairs). */
export const parseUnit = (row: unknown) => {
  const u = unitSchema.parse(row)
  return {
    slug: u.id,
    name: u.n,
    shortName: u.short ?? u.n.replace(/^CEMS /, ''),
    group: u.g,
    accentColour: u.c,
    description: u.d,
    head: u.head,
    headTitle: u.role,
    members: u.team.map(([name, title]) => ({ name, title })),
    staffCount: u.staff?.[0] ?? null,
    staffLabel: u.staff?.[1] ?? null,
    business: u.g === 'biz' ? kindOf(u.id) : null,
  }
}

/** `REC` entry's issuer code. */
export const ISSUER_OF: Record<string, { key: string; label: string }> = {
  tp: { key: 'transpeshawar', label: 'TransPeshawar' },
  unhcr: { key: 'unhcr', label: 'UNHCR' },
}
