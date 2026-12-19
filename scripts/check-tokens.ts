/**
 * Fails if a raw colour appears outside src/styles/tokens.css, in the files that make up the design
 * system and shell (README.md section 3 / plan phase 1: "No inline hex colours remain outside the token file").
 * Payload website-template files are checked once Phase 2 removes or restyles them.
 *   pnpm check:tokens
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = process.cwd()

const SCOPES = [
  'src/styles',
  'src/components/shell',
  'src/components/ui/Tabs.tsx',
  'src/components/ui/Dialog.tsx',
  'src/components/ui/Lightbox.tsx',
  'src/components/ui/Carousel.tsx',
  'src/components/ui/Counter.tsx',
  'src/components/ui/Reveal.tsx',
  'src/components/ui/Marquee.tsx',
  'src/components/ui/Accordion.tsx',
  'src/components/ui/SubNav.tsx',
  'src/components/ui/BarChart.tsx',
  'src/components/ui/Gear.tsx',
  'src/components/ui/LiveRegion.tsx',
  'src/components/ui/Media.tsx',
  'src/components/ui/primitives.tsx',
  'src/components/ui/Orbit.tsx',
  'src/components/ui/CounterFigure.tsx',
  'src/components/home',
  'src/components/projects',
  'src/components/about',
  'src/components/map',
  'src/app/(frontend)/(site)/page.tsx',
  'src/app/(frontend)/(site)/about',
  'src/lib/pages',
  'src/lib/map.ts',
  'src/app/(frontend)/(site)/%5Fcomponents',
  'src/lib/siteDefaults.ts',
  'src/lib/site.ts',
]
const ALLOWED = new Set(['src/styles/tokens.css'])

// #rgb, #rgba, #rrggbb, #rrggbbaa, and functional colours with literal numbers.
const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g
const FUNC = /\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\(\s*\d/g

function walk(path: string, out: string[] = []): string[] {
  const full = join(root, path)
  if (statSync(full).isDirectory()) {
    for (const name of readdirSync(full)) walk(join(path, name), out)
  } else if (/\.(css|tsx?|mdx?)$/.test(path)) {
    out.push(path)
  }
  return out
}

const findings: string[] = []
for (const scope of SCOPES) {
  for (const file of walk(scope)) {
    if (ALLOWED.has(file)) continue
    readFileSync(join(root, file), 'utf8')
      .split('\n')
      .forEach((line, index) => {
        // Hash anchors and CSS ids such as href="#main" are not colours; only flag colour-shaped hex.
        const hits = [...(line.match(HEX) ?? []), ...(line.match(FUNC) ?? [])].filter(
          (hit) => !/^#(?:main|footer|top)$/.test(hit),
        )
        if (hits.length)
          findings.push(`${relative(root, join(root, file))}:${index + 1}  ${hits.join(', ')}`)
      })
  }
}

if (findings.length) {
  console.error(
    `Raw colours found outside src/styles/tokens.css:\n${findings.map((f) => `  ${f}`).join('\n')}`,
  )
  process.exit(1)
}
console.log('check:tokens OK: no raw colour values outside src/styles/tokens.css.')
