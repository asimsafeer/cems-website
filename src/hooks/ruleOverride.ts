import type { CollectionBeforeChangeHook, GlobalBeforeChangeHook } from 'payload'

type OverrideData = { active?: boolean; note?: string | null; by?: unknown; at?: string | null }

/**
 * Audit trail for the content-rule override (src/fields/ruleText.ts). When an admin switches the
 * override on, record who and when; ignore any client-supplied values; clear them when it is off.
 * The override is logged so it shows up when auditing what bypassed the rules.
 */
const stamp = (
  data: Record<string, unknown>,
  originalDoc: Record<string, unknown> | undefined,
  user: { id: number | string } | null | undefined,
  log: (message: string) => void,
  where: string,
): Record<string, unknown> => {
  const incoming = data.ruleOverride as OverrideData | undefined
  if (!incoming) return data
  const before = originalDoc?.ruleOverride as OverrideData | undefined

  if (incoming.active !== true) {
    return {
      ...data,
      ruleOverride: { active: false, note: incoming.note ?? null, by: null, at: null },
    }
  }
  if (before?.active === true) {
    return { ...data, ruleOverride: { ...incoming, by: before.by ?? null, at: before.at ?? null } }
  }
  log(
    `Content-rule override switched on for ${where} by user ${user?.id ?? 'unknown'}: ${incoming.note ?? ''}`,
  )
  return {
    ...data,
    ruleOverride: { ...incoming, by: user?.id ?? null, at: new Date().toISOString() },
  }
}

export const stampRuleOverrideCollection: CollectionBeforeChangeHook = ({
  collection,
  data,
  originalDoc,
  req,
}) =>
  stamp(data, originalDoc, req.user, (message) => req.payload.logger.warn(message), collection.slug)

export const stampRuleOverrideGlobal: GlobalBeforeChangeHook = ({
  data,
  originalDoc,
  req,
  global,
}) => stamp(data, originalDoc, req.user, (message) => req.payload.logger.warn(message), global.slug)
