/**
 * Content rules (plan README §3.7, phase-02 task 6). Pure functions, no Payload imports, so they
 * run in field validators, hooks, scripts and tests alike.
 *
 * What is rejected, and why:
 * - contract values and money amounts: client contracts are confidential;
 * - PO / work-order / contract numbers: same;
 * - personal email addresses: only company addresses may be published;
 * - "74M" passengers: a wrong BRT figure (the approved one is 300M+ through the end of 2024);
 * - any BRT mention on the Energy business: BRT lives on the O&M page only.
 */

export type RuleId =
  'currency' | 'million' | 'po-number' | 'personal-email' | 'wrong-brt' | 'brt-on-energy'

export type RuleViolation = {
  rule: RuleId
  /** The text that matched, trimmed, for the editor message. */
  match: string
  message: string
}

export type RuleContext = {
  /** True when the text belongs to the Energy business (or an Energy-only project). */
  energy?: boolean
}

type Rule = {
  id: RuleId
  pattern: RegExp
  message: (match: string) => string
  /** When set, the rule only applies if this returns true for the context. */
  appliesTo?: (context: RuleContext) => boolean
}

const CURRENCY_CODES = '(?:PKR|Rs\\.?|USD|US\\$|EUR|GBP|AED|SAR|OMR)'

const RULES: Rule[] = [
  {
    id: 'currency',
    // "PKR 12", "Rs. 4,500", "USD 1.2", "$300", "₨ 5"
    pattern: new RegExp(`(?:\\b${CURRENCY_CODES}\\s?\\d|[$₨€£]\\s?\\d)`, 'i'),
    message: (m) =>
      `"${m}" looks like a money amount. Contract values must not be published. Remove the amount.`,
  },
  {
    id: 'million',
    // "12 million", "3.5 crore", "40 lakh". Write "300M+" style figures for counts instead.
    pattern: /\b\d[\d,.]*\s?(?:million|billion|crore|lakh|lac)\b/i,
    message: (m) =>
      `"${m}" looks like a contract value. Contract values must not be published. For counts, write the short form (for example 300M+).`,
  },
  {
    id: 'po-number',
    // "PO-2025-441", "WO 2025/12", "LOA-12-345"
    pattern: /\b(?:PO|WO|LOA|TO)[\s#-]?\d{2,4}[-/]\d+(?:[-/]\d+)*\b/i,
    message: (m) => `"${m}" looks like a PO or contract number. These must not be published.`,
  },
  {
    id: 'po-number',
    // "PO number 1234", "contract no. ABC-1234", "agreement # 7788-A"
    pattern:
      /\b(?:purchase order|PO|contract|agreement|work order)\s*(?:no\.?|number|#)\s*[:-]?\s*[A-Z0-9][A-Z0-9/-]*\d[A-Z0-9/-]*/i,
    message: (m) => `"${m}" looks like a PO or contract number. These must not be published.`,
  },
  {
    id: 'personal-email',
    pattern:
      /[\w.+-]+@(?:gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|aol|proton|protonmail)\.(?:com|me|pk|net)\b/i,
    message: (m) => `"${m}" is a personal email address. Only company addresses may be published.`,
  },
  {
    id: 'wrong-brt',
    pattern: /\b74\s?(?:M\b|million)/i,
    message: (m) =>
      `"${m}" is not an approved figure. Use "300M+ journeys through the end of 2024" (86.5M in 2024).`,
  },
  {
    id: 'brt-on-energy',
    pattern: /\bBRT\b|bus rapid transit/i,
    appliesTo: (context) => context.energy === true,
    message: (m) => `"${m}": BRT must not be mentioned on the Energy business. It belongs on O&M.`,
  },
]

/** Every rule the text breaks, in rule order. Empty array when the text is clean. */
export function findViolations(
  text: string | null | undefined,
  context: RuleContext = {},
): RuleViolation[] {
  if (!text) return []
  const found: RuleViolation[] = []
  for (const rule of RULES) {
    if (rule.appliesTo && !rule.appliesTo(context)) continue
    const match = rule.pattern.exec(text)
    if (!match) continue
    const snippet = match[0].trim()
    found.push({ rule: rule.id, match: snippet, message: rule.message(snippet) })
  }
  return found
}

/** First violation message, or `true` (the Payload validator contract). */
export function checkText(
  text: string | null | undefined,
  context: RuleContext = {},
): true | string {
  const [first] = findViolations(text, context)
  return first ? first.message : true
}

/** All plain-text strings inside a Lexical editor state (any depth). */
export function lexicalToText(state: unknown): string {
  const parts: string[] = []
  const walk = (node: unknown): void => {
    if (!node || typeof node !== 'object') return
    const record = node as Record<string, unknown>
    if (typeof record.text === 'string') parts.push(record.text)
    if (typeof record.url === 'string') parts.push(record.url)
    if (Array.isArray(record.children)) record.children.forEach(walk)
    if (record.root) walk(record.root)
  }
  walk(state)
  return parts.join('\n')
}
