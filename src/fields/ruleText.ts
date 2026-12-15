import type {
  Field,
  GroupField,
  RichTextField,
  TextareaField,
  TextField,
  TextFieldSingleValidation,
} from 'payload'

import { adminFieldAccess } from '@/access/roles'
import { findViolations, lexicalToText, type RuleContext } from '@/lib/contentRules'

/**
 * Field factories that attach the content-rule linter (src/lib/contentRules.ts) as a validator.
 * Use them for every text, textarea and rich text field in `businesses`, `projects`,
 * `case-studies` and `stats`. A test fails if a raw text field slips through.
 * An admin can override per document (group `ruleOverride`) with a recorded note.
 */

type Options = {
  /**
   * Decides whether the document is on the Energy business (BRT is forbidden there).
   * Default: the document has `kind === 'energy'`.
   */
  isEnergy?: (data: Record<string, unknown>, req: unknown) => boolean | Promise<boolean>
}

const defaultIsEnergy: NonNullable<Options['isEnergy']> = (data) => data.kind === 'energy'

type ValidateArgs = { data?: unknown; req?: unknown }

async function evaluate(
  text: string,
  args: ValidateArgs,
  options: Options,
): Promise<true | string> {
  if (!text) return true
  const data = (args.data ?? {}) as Record<string, unknown>
  const override = data.ruleOverride as { active?: boolean } | undefined
  if (override?.active === true) return true
  const energy = await (options.isEnergy ?? defaultIsEnergy)(data, args.req)
  const context: RuleContext = { energy }
  const [first] = findViolations(text, context)
  return first ? first.message : true
}

const compose =
  <T>(existing: unknown, check: (value: T, args: ValidateArgs) => Promise<true | string>) =>
  async (value: T, args: ValidateArgs) => {
    if (typeof existing === 'function') {
      const result = await (existing as (v: T, a: ValidateArgs) => unknown)(value, args)
      if (result !== true) return result as string
    }
    return check(value, args)
  }

/** Adds the rule validator to an existing text or textarea field (for example the SEO plugin's fields). */
export const withRuleValidation = <T extends TextField | TextareaField>(
  field: T,
  options: Options = {},
): T =>
  ({
    ...field,
    custom: { ...field.custom, ruleChecked: true },
    validate: compose<string | null | undefined>(field.validate, (value, args) =>
      evaluate(value ?? '', args, options),
    ),
  }) as T

export const ruleText = (field: Omit<TextField, 'type'>, options: Options = {}): TextField =>
  ({
    ...field,
    type: 'text',
    custom: { ...field.custom, ruleChecked: true },
    validate: compose<string | null | undefined>(field.validate, (value, args) =>
      evaluate(value ?? '', args, options),
    ) as unknown as TextFieldSingleValidation,
  }) as TextField

export const ruleTextarea = (
  field: Omit<TextareaField, 'type'>,
  options: Options = {},
): TextareaField =>
  ({
    ...field,
    type: 'textarea',
    custom: { ...field.custom, ruleChecked: true },
    validate: compose<string | null | undefined>(field.validate, (value, args) =>
      evaluate(value ?? '', args, options),
    ),
  }) as TextareaField

export const ruleRichText = (
  field: Omit<RichTextField, 'type'>,
  options: Options = {},
): RichTextField =>
  ({
    ...field,
    type: 'richText',
    custom: { ...field.custom, ruleChecked: true },
    validate: compose<unknown>(field.validate, (value, args) =>
      evaluate(lexicalToText(value), args, options),
    ),
  }) as RichTextField

/** Admin-only override with an audit trail. Add once to each collection or global that uses the rules. */
export const ruleOverrideField = (): GroupField => ({
  name: 'ruleOverride',
  type: 'group',
  label: 'Content rule override (admin only)',
  admin: {
    position: 'sidebar',
    description:
      'Only for text the content rules wrongly reject. Tick it, write why, and save. The override is recorded with your name and the date.',
  },
  access: { create: adminFieldAccess, update: adminFieldAccess },
  fields: [
    {
      name: 'active',
      type: 'checkbox',
      label: 'Skip the content rules for this document',
      defaultValue: false,
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'Audit note',
      custom: { ruleExempt: 'audit note written by an admin about why the rules were skipped' },
      admin: {
        condition: (_data, sibling) => sibling?.active === true,
        description: 'Required. Say which text was flagged and why it is safe to publish.',
      },
      validate: (value: string | null | undefined, { siblingData }: { siblingData?: unknown }) => {
        const active = (siblingData as { active?: boolean } | undefined)?.active === true
        return active && !value?.trim()
          ? 'An audit note is required to override the content rules.'
          : true
      },
    },
    {
      name: 'by',
      type: 'relationship',
      relationTo: 'users',
      label: 'Overridden by',
      admin: { readOnly: true, condition: (_data, sibling) => sibling?.active === true },
    },
    {
      name: 'at',
      type: 'date',
      label: 'Overridden at',
      admin: { readOnly: true, condition: (_data, sibling) => sibling?.active === true },
    },
  ],
})

/**
 * Marks a text field as not prose (slug, key, URL, code) so the "every text field is rule-checked"
 * test skips it. The reason is required so reviews can see why.
 */
export const exemptFromRules = <T extends Field>(field: T, reason: string): T => ({
  ...field,
  custom: { ...(field as { custom?: object }).custom, ruleExempt: reason },
})

/** True if the field list (recursively) contains a text-like field without a rule validator. */
export function findUncheckedTextFields(fields: Field[], path = ''): string[] {
  const unchecked: string[] = []
  for (const field of fields) {
    const name = 'name' in field && field.name ? `${path}${field.name}` : path
    const next = 'name' in field && field.name ? `${name}.` : path
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        const tabPath = 'name' in tab && tab.name ? `${path}${tab.name}.` : path
        unchecked.push(...findUncheckedTextFields(tab.fields, tabPath))
      }
      continue
    }
    if ('fields' in field && Array.isArray(field.fields)) {
      unchecked.push(...findUncheckedTextFields(field.fields, next))
    }
    if (field.type === 'blocks') {
      for (const block of field.blocks)
        unchecked.push(...findUncheckedTextFields(block.fields, next))
    }
    if (field.type === 'text' || field.type === 'textarea' || field.type === 'richText') {
      const custom = field.custom as { ruleChecked?: boolean; ruleExempt?: string } | undefined
      // `slug` is an identifier generated from the title, not prose.
      // `id` is the row identifier Payload adds to every array and block row.
      const isStructural = field.name === 'slug' || field.name === 'id'
      if (!custom?.ruleChecked && !custom?.ruleExempt && !isStructural) unchecked.push(name)
    }
  }
  return unchecked
}
