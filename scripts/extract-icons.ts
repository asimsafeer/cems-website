/**
 * One-off extractor: reads the icon maps out of the approved prototype and writes
 * src/icons/data.generated.ts. The output is committed; re-run only if the prototype changes.
 *
 *   pnpm tsx scripts/extract-icons.ts [path-to-prototype-site-folder]
 *
 * Default folder: ./reference/site (git-ignored local copy of the prototype).
 * Hard-coded brand orange is replaced with the design token so icons follow the theme.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import vm from 'node:vm'

const siteDir = resolve(process.argv[2] ?? join(process.cwd(), 'reference/site'))
const outFile = join(process.cwd(), 'src/icons/data.generated.ts')

const read = (name: string) => readFileSync(join(siteDir, name), 'utf8')

/** Evaluate an object or array literal that starts at `marker` (pure data, in a bare VM context). */
function literalAfter(source: string, marker: RegExp): unknown {
  const match = marker.exec(source)
  if (!match) throw new Error(`Marker ${marker} not found`)
  let i = match.index + match[0].length
  const open = source[i]
  const close = open === '{' ? '}' : ']'
  if (open !== '{' && open !== '[') throw new Error(`Expected a literal after ${marker}`)
  let depth = 0
  let quote: string | null = null
  const start = i
  for (; i < source.length; i += 1) {
    const ch = source[i]
    if (quote) {
      if (ch === '\\') i += 1
      else if (ch === quote) quote = null
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') quote = ch
    else if (ch === open) depth += 1
    else if (ch === close) {
      depth -= 1
      if (depth === 0) break
    }
  }
  return vm.runInNewContext(`(${source.slice(start, i + 1)})`, Object.create(null), {
    timeout: 1000,
  })
}

const tokenise = (body: string) =>
  body.replaceAll('#EA7622', 'var(--orange)').replaceAll('#ea7622', 'var(--orange)')

type Entry = { key: string; label: string; body: string }
type SetDef = { id: string; viewBox: string; entries: Entry[] }

function fromMap(map: Record<string, string>, labels: Record<string, string>): Entry[] {
  return Object.keys(labels).map((key) => {
    const body = map[key]
    if (!body) throw new Error(`Icon "${key}" missing from the prototype map`)
    return { key, label: labels[key] as string, body: tokenise(body) }
  })
}

const sets: SetDef[] = []

const energy = literalAfter(read('energy.html'), /const ICON = /) as Record<string, string>
sets.push({
  id: 'energy',
  viewBox: '0 0 48 48',
  entries: fromMap(energy, {
    solar: 'Solar panel',
    assess: 'Assessment',
    iso: 'ISO energy management',
    hydro: 'Hydropower',
    build: 'Build and install',
    om: 'Operation and maintenance',
    un: 'Humanitarian partners',
    gov: 'Government',
    ind: 'Industry',
    com: 'Communities',
  }),
})

const mep = literalAfter(read('mep.html'), /const ICON = /) as Record<string, string>
sets.push({
  id: 'mep',
  viewBox: '0 0 48 48',
  entries: fromMap(mep, {
    hvac: 'HVAC',
    plumb: 'Plumbing',
    fire: 'Fire protection',
    elec: 'Electrical',
    gas: 'Gas systems',
    health: 'Healthcare',
    power: 'Power',
    com: 'Commercial buildings',
    gov: 'Government buildings',
  }),
})

const om = literalAfter(read('om.html'), /const ICON = /) as Record<string, string>
sets.push({
  id: 'om',
  viewBox: '0 0 48 48',
  entries: fromMap(om, {
    gen: 'Generators',
    pump: 'Pumps',
    fuel: 'Fuel',
    lift: 'Lifts and escalators',
    door: 'Platform screen doors',
    elec: 'Electrical',
    power: 'Power',
    water: 'Water',
    station: 'Station',
  }),
})

const hospitality = literalAfter(read('hospitality.html'), /const ICON = /) as Record<
  string,
  string
>
sets.push({
  id: 'hospitality',
  viewBox: '0 0 48 48',
  entries: fromMap(hospitality, {
    water: 'Hot water',
    bell: 'Room service',
    lift: 'Lift',
    park: 'Parking',
    heat: 'Heating',
    laundry: 'Laundry',
    sun: 'Solar power',
    wifi: 'Wi-Fi',
    cup: 'Breakfast',
    hut: 'Private hut',
    tree: 'Grounds',
    mount: 'Mountain views',
    brief: 'Meeting space',
    map: 'Location',
    school: 'Schools and universities',
    heart: 'Couples',
  }),
})

const environment = literalAfter(read('poultry.html'), /const IC = /) as Record<string, string>
sets.push({
  id: 'environment',
  viewBox: '0 0 24 24', // the prototype draws these on a 24 x 24 grid
  entries: fromMap(environment, {
    temp: 'Temperature',
    air: 'Fresh air',
    hum: 'Humidity',
    light: 'Light',
    feed: 'Feed',
    water: 'Water',
  }),
})

const valueIcons = literalAfter(read('about.html'), /const VICON = /) as string[]
const valueKeys: [string, string][] = [
  ['integrity', 'Integrity (shield)'],
  ['sustainability', 'Sustainability (leaf)'],
  ['collaboration', 'Collaboration (rings)'],
  ['excellence', 'Excellence (star)'],
  ['responsibility', 'Social responsibility (people)'],
]
sets.push({
  id: 'value',
  viewBox: '0 0 40 40',
  entries: valueKeys.map(([key, label], index) => {
    const body = valueIcons[index]
    if (!body) throw new Error(`Value icon ${index} missing`)
    return { key, label, body: tokenise(body) }
  }),
})

// Social icons live as template strings in contact.html, with different paint modes.
const contact = read('contact.html')
const social = (variable: string): { body: string } => {
  const match = new RegExp(`${variable}:\\s*[\`']<svg[^>]*>(.*?)</svg>[\`']`, 's').exec(contact)
  if (!match) throw new Error(`Social icon ${variable} not found in contact.html`)
  return { body: match[1] as string }
}
const li = social('li')
const fb = social('fb')
const ig = social('ig')

const header = `/* GENERATED by scripts/extract-icons.ts from the approved prototype. Do not edit by hand. */
/* Bodies are trusted constants (inner SVG markup). Colours use design tokens, not raw hex. */

export type IconData = { label: string; body: string }
export type IconSetData = { viewBox: string; paint?: 'fill' | 'stroke'; icons: Record<string, IconData> }

`
const objectFor = (set: SetDef) =>
  `  ${set.id}: {\n    viewBox: '${set.viewBox}',\n    icons: {\n${set.entries
    .map(
      (entry) =>
        `      ${JSON.stringify(entry.key)}: { label: ${JSON.stringify(entry.label)}, body: ${JSON.stringify(entry.body)} },`,
    )
    .join('\n')}\n    },\n  },`

const socialObject = `  social: {
    viewBox: '0 0 24 24',
    icons: {
      linkedin: { label: 'LinkedIn', body: ${JSON.stringify(li.body)}, paint: 'fill' },
      facebook: { label: 'Facebook', body: ${JSON.stringify(fb.body)}, paint: 'fill' },
      instagram: { label: 'Instagram', body: ${JSON.stringify(ig.body)}, paint: 'stroke' },
    },
  },`

writeFileSync(
  outFile,
  `${header}export const ICON_SETS = {\n${sets.map(objectFor).join('\n')}\n${socialObject}\n} as const\n`,
)
console.log(`Wrote ${outFile}`)
for (const set of sets) console.log(`  ${set.id}: ${set.entries.length}`)
console.log('  social: 3')
