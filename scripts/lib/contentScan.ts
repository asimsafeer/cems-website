/**
 * Static content gate for the public page code (README section 3.5 and 3.7). It reads source files,
 * not the database: copy an editor owns must come from the CMS, so a page component may contain
 * interface labels ("Explore →", "Pause slideshow") but no sentences, no dead links and no leftovers.
 */
import { findViolations } from '../../src/lib/contentRules'

export type Finding = { file: string; line: number; rule: string; text: string }

/** Short interface wording that is allowed to live in code. Anything longer comes from the CMS. */
export const UI_TEXT_ALLOWED = new Set([
  'Where we have worked',
  'No certificates to show.',
  'No milestones to show.',
  'Nothing to show yet.',
])

/** Words in a JSX text node before it counts as copy rather than a label. */
const MAX_LABEL_WORDS = 3

const BANNED: { rule: string; pattern: RegExp }[] = [
  { rule: 'placeholder-link', pattern: /href=(?:"#"|'#'|\{['"]#['"]\})/ },
  { rule: 'placeholder-link', pattern: /href=(?:"#(?:top|footer)"|'#(?:top|footer)')/ },
  { rule: 'leftover', pattern: /\b(?:TODO|FIXME|XXX)\b/ },
  { rule: 'coming-soon', pattern: /coming soon/i },
  { rule: 'lorem', pattern: /lorem ipsum/i },
]

const stripComments = (source: string): string =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:])\/\/.*$/gm, (_m, lead: string) => lead)

export function scanSource(file: string, source: string): Finding[] {
  const findings: Finding[] = []
  const code = stripComments(source)
  const lines = code.split('\n')

  lines.forEach((text, index) => {
    for (const { rule, pattern } of BANNED) {
      if (pattern.test(text)) findings.push({ file, line: index + 1, rule, text: text.trim() })
    }
    // Content rules over literal strings: wrong BRT figure, money, personal e-mail.
    for (const literal of text.match(/(["'`])(?:(?!\1)[^\\\n]|\\.)*\1/g) ?? []) {
      if (/\$\d/.test(literal)) continue // a regex replacement such as 'M$1,$2', not money
      for (const violation of findViolations(literal.slice(1, -1))) {
        findings.push({
          file,
          line: index + 1,
          rule: `content:${violation.rule}`,
          text: violation.match,
        })
      }
    }
  })

  // JSX text nodes: >some words here<  (only in .tsx; the TypeScript around them is not copy)
  if (!file.endsWith('.tsx')) return findings
  const nodes = /(>|\})\s*([^<>{}\n]*[A-Za-z][^<>{}\n]*?)\s*(?=<|\{)/g
  for (const match of code.matchAll(nodes)) {
    const text = (match[2] ?? '').replace(/\s+/g, ' ').trim()
    if (!text || /^[\W\d_]+$/.test(text)) continue
    if (UI_TEXT_ALLOWED.has(text)) continue
    if (/[=;(){}]|\b(?:function|return|const|type|export|else|import)\b/.test(text)) continue // code
    const words = text.split(' ').filter((w) => /[A-Za-z]/.test(w))
    if (words.length <= MAX_LABEL_WORDS) continue
    const line = code.slice(0, match.index).split('\n').length
    findings.push({ file, line, rule: 'hardcoded-copy', text })
  }
  return findings
}
