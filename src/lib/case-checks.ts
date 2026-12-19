import { findViolations } from './contentRules'

/**
 * Consistency checks for the Projects pages: the numbers on the case studies against the data they
 * come from, and the content rules on every project and story. Pure; `scripts/check-projects.ts`
 * feeds it from the database and the tests feed it fixtures.
 */

export type CheckResult = {
  id: string
  /** `data`: worked out from records. `editor`: typed by an editor, cross-checked against a figure only. */
  basis: 'data' | 'editor'
  ok: boolean
  detail: string
}

type PlantRow = { title: string; sector: string; businesses: string[]; figure: number | null }

export type CaseCheckInput = {
  projects: PlantRow[]
  farms: { birdsPerFlock: number; flocksPerYear: number }[]
  /** Figures from the `stats` global by key. */
  stats: Record<string, number>
  /** The figures printed on each story, by tab label then caption. */
  caseFigures: Record<string, { value: number; label: string }[]>
  tiles: { label: string; count: number }[]
}

const near = (a: number, b: number) => Math.abs(a - b) < 0.5

const figureOf = (figures: { value: number; label: string }[] | undefined, pattern: RegExp) =>
  figures?.find((f) => pattern.test(f.label))?.value

export function checkCaseNumbers(input: CaseCheckInput): CheckResult[] {
  const out: CheckResult[] = []
  const add = (id: string, basis: CheckResult['basis'], ok: boolean, detail: string) =>
    out.push({ id, basis, ok, detail })

  const hydro = input.projects.filter((p) => p.sector === 'hydropower')
  const energyPlants = hydro.filter((p) => p.businesses.includes('energy'))
  const mepPlants = hydro.filter((p) => p.businesses.includes('mep'))
  const mw = energyPlants.reduce((sum, p) => sum + (p.figure ?? 0), 0)
  const hydroCase = input.caseFigures.Hydropower
  const printedMw = figureOf(hydroCase, /auxiliary/i)
  add(
    'hydropower MW',
    'data',
    printedMw !== undefined && near(mw, printedMw) && near(mw, input.stats['hydropower-mw'] ?? -1),
    `Energy plants add up to ${Math.round(mw * 10) / 10} MW; story prints ${printedMw}; figure hydropower-mw is ${input.stats['hydropower-mw']}`,
  )
  add(
    'hydropower plants for PEDO',
    'data',
    figureOf(hydroCase, /PEDO/i) === energyPlants.length,
    `${energyPlants.length} Energy plants; story prints ${figureOf(hydroCase, /PEDO/i)}`,
  )
  add(
    'hydropower plants with MEP design',
    'data',
    figureOf(hydroCase, /MEP/i) === mepPlants.length,
    `${mepPlants.length} MEP plants; story prints ${figureOf(hydroCase, /MEP/i)}`,
  )

  const tileTotal = input.tiles.reduce((sum, t) => sum + t.count, 0)
  const unhcr = input.caseFigures['UNHCR solarisation']
  add(
    'UNHCR facilities',
    'data',
    tileTotal > 0 &&
      tileTotal === figureOf(unhcr, /facilities/i) &&
      tileTotal === input.stats['solar-facilities'] &&
      (input.stats['health-facilities'] ?? 0) + (input.stats['education-facilities'] ?? 0) ===
        tileTotal,
    `Tiles ${tileTotal}; story prints ${figureOf(unhcr, /facilities/i)}; figures say ${input.stats['solar-facilities']} (${input.stats['health-facilities']} health + ${input.stats['education-facilities']} education)`,
  )

  const birds = input.farms.reduce((sum, f) => sum + f.birdsPerFlock * f.flocksPerYear, 0)
  const farmsCase = input.caseFigures['Our hotel and farms']
  add(
    'birds a year',
    'data',
    birds > 0 && birds === figureOf(farmsCase, /birds/i) && birds === input.stats['birds-per-year'],
    `Farms add up to ${birds}; story prints ${figureOf(farmsCase, /birds/i)}; figure birds-per-year is ${input.stats['birds-per-year']}`,
  )

  const editorCheck = (id: string, printed: number | undefined, stat: string | null) =>
    add(
      id,
      'editor',
      printed !== undefined && (stat === null || printed === input.stats[stat]),
      `Typed by an editor${stat ? ` and equal to figure ${stat} (${input.stats[stat]})` : ''}; printed ${printed}`,
    )
  editorCheck('own solar kW', figureOf(farmsCase, /solar/i), 'own-solar-kw')
  editorCheck('UNHCR solar MW', figureOf(unhcr, /solar/i), 'solar-mw')
  editorCheck(
    'airport hospitals',
    figureOf(input.caseFigures['King Khalid Airport'], /hospitals/i),
    null,
  )
  editorCheck('rooms and huts', figureOf(farmsCase, /rooms/i), null)
  return out
}

export type ProjectTextInput = {
  title: string
  client: string
  text: string
  businesses: string[]
}

const BRT = /\bBRT\b|bus rapid transit/i
const JOINT = /\bJV\b|joint venture|consortium/i

/** Messages for everything on one project or story that breaks a content rule. */
export function textProblems(input: ProjectTextInput): string[] {
  const problems: string[] = []
  const energyOnly = input.businesses.length > 0 && input.businesses.every((b) => b === 'energy')
  const whole = [input.title, input.client, input.text].join('\n')
  for (const v of findViolations(whole, { energy: energyOnly })) problems.push(v.message)
  if (BRT.test(whole)) {
    if (input.businesses.includes('energy'))
      problems.push('BRT work is tagged Energy; it belongs to O&M only.')
    if (input.client && !/^TransPeshawar$/i.test(input.client))
      problems.push(`BRT work names "${input.client}"; only TransPeshawar may be named.`)
    if (JOINT.test(whole)) problems.push('BRT work mentions a joint venture or partner company.')
  }
  return problems
}
