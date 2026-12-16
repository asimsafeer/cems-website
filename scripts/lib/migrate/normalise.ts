/**
 * The one place where the importer changes the prototype's wording. Every rule that fires is
 * recorded (field path, before, after) and ends up in docs/content-changes.md for CEMS to approve,
 * so nothing is changed silently. Rules only touch visible text: keys, paths, links, colours and
 * identifiers are never rewritten.
 */
export type Rule = {
  id: string
  /** One line for CEMS: what changes and why. */
  why: string
  pattern: RegExp
  replace: string | ((match: string, ...groups: string[]) => string)
}

export const RULES: Rule[] = [
  {
    id: 'hydropower-one-word',
    why: 'One spelling for hydropower: "Hydro Power Plant" becomes "Hydropower Plant" (plan: naming drift).',
    pattern: /\bHydro Power\b/g,
    replace: 'Hydropower',
  },
  {
    id: 'matiltan',
    why: 'The prototype spells the plant both "Mataltan" and "Matiltan". The place and project are Matiltan (Gorkin-Matiltan), so "Mataltan" becomes "Matiltan".',
    pattern: /\bMataltan\b/g,
    replace: 'Matiltan',
  },
  {
    id: 'mastuj',
    why: 'The lake is in Mastuj (the image file already says so); "Mastij" becomes "Mastuj".',
    pattern: /\bMastij\b/g,
    replace: 'Mastuj',
  },
  {
    id: 'killa',
    why: 'The official district names are Killa Abdullah and Killa Saifullah; "Qilla" becomes "Killa".',
    pattern: /\bQilla\b/g,
    replace: 'Killa',
  },
  {
    id: 'bahrain-swat',
    why: 'Bahrain here is a town in Swat; readers may think of the country, so "Swat" is added.',
    pattern: /(Daral Khwar Hydropower Plant, 37 MW, )Bahrain$/g,
    replace: '$1Bahrain, Swat',
  },
  {
    id: 'unhcr-task-order-number',
    why: 'Task order numbers are contract reference numbers. Until CEMS decides whether they may be public, the wording is "task order" without the number (plan phase 3, task 7).',
    pattern: /\btask order 2025-00\d\b/gi,
    replace: 'task order',
  },
  {
    id: 'brt-million-journeys-2024',
    why: 'Approved BRT wording is "300M+ journeys through the end of 2024" (and the content rules reject "300 million").',
    pattern: /\b300 million\+? journeys through 2024\b/g,
    replace: '300M+ journeys through the end of 2024',
  },
  {
    id: 'brt-million-journeys',
    why: 'The content rules reject "300 million"; the approved short form is "300M+".',
    pattern: /\b300 million\+?(?= journeys)/g,
    replace: '300M+',
  },
  {
    id: 'brt-million-2024',
    why: 'The content rules reject "86.5 million"; the approved short form is "86.5M".',
    pattern: /\b86\.5 million\b/g,
    replace: '86.5M',
  },
  {
    id: 'brt-commuters-range',
    why: 'One phrase for BRT commuters everywhere: "300,000 to 345,000+ a day" (the Home values list said "300,000+").',
    pattern: /\b300,000\+ commuters a day\b/g,
    replace: '300,000 to 345,000+ commuters a day',
  },
]

/** Keys whose values are identifiers, links, colours or file names, never prose. */
const SKIP_KEYS = new Set([
  'slug',
  'code',
  'key',
  'kind',
  'href',
  'url',
  'email',
  'filename',
  'colour',
  'accentColour',
  'platform',
  'icon',
  'iconKey',
  'type',
  'group',
  'role',
  'phoneHref',
  'sortYear',
  'path',
  'province',
  'regions',
  'sector',
  '_status',
  'blockType',
])

export type Change = { path: string; rule: string; before: string; after: string }

const looksLikeIdentifier = (value: string) =>
  /^(?:https?:|\/|assets\/|#|mailto:|tel:)/.test(value) || /^[a-z0-9_-]+$/.test(value)

export function normaliseText(value: string): { value: string; rules: string[] } {
  let text = value
  const rules: string[] = []
  for (const rule of RULES) {
    const next = text.replace(rule.pattern, rule.replace as string)
    if (next !== text) {
      rules.push(rule.id)
      text = next
    }
  }
  return { value: text, rules }
}

/** Applies the rules to every prose string in `data` (any depth) and records each change. */
export function normaliseDeep<T>(data: T, prefix: string, changes: Change[]): T {
  const visit = (value: unknown, path: string, key: string): unknown => {
    if (typeof value === 'string') {
      if (SKIP_KEYS.has(key) || looksLikeIdentifier(value)) return value
      const result = normaliseText(value)
      for (const rule of result.rules) {
        changes.push({ path, rule, before: value, after: result.value })
      }
      return result.value
    }
    if (Array.isArray(value))
      return value.map((item, index) => visit(item, `${path}[${index}]`, key))
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([k, v]) => [k, visit(v, `${path}.${k}`, k)]),
      )
    }
    return value
  }
  return visit(data, prefix, '') as T
}
