/**
 * Splits a figure the prototype writes as one string ("5.2 MW", "300M+", "345,000+", "3 of 3") into
 * the CMS's value and unit, where the value is digits only.
 */
const LEADING_NUMBER = /^(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(.*)$/

export type Figure = { value: string; suffix?: string; label?: string }

/** `null` when there is no leading number ("Riyadh", "ToT", "USAID"): such text is not a figure. */
export function splitFigure(text: string, label?: string): Figure | null {
  const match = LEADING_NUMBER.exec(text.trim())
  if (!match) return null
  const [, value = '', rest = ''] = match
  // "st" in "1st" and similar ordinal suffixes keep the number and move the rest to the unit.
  return { value, ...(rest ? { suffix: rest } : {}), ...(label ? { label } : {}) }
}
