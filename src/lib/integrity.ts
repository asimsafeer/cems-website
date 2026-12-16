import { lexicalToText } from './contentRules'

/**
 * Pure integrity rules (phase-02 task 6). Each returns `true` or an editor-facing message, so they
 * drop straight into Payload field validators and hooks and are unit tested without a database.
 */

/** Earliest year a CEMS project can have (the company started in 2017; 2015 leaves room for predecessors). */
export const PROJECT_MIN_YEAR = 2015

export function projectYearProblem(
  year: number | null | undefined,
  now: Date = new Date(),
): true | string {
  if (year === null || year === undefined) return true
  const max = now.getFullYear() + 1
  if (!Number.isInteger(year) || year < PROJECT_MIN_YEAR || year > max) {
    return `Year must be a whole number from ${PROJECT_MIN_YEAR} to ${max}, or left empty if unknown.`
  }
  return true
}

export function projectBusinessesProblem(businesses: unknown): true | string {
  return Array.isArray(businesses) && businesses.length > 0
    ? true
    : 'Pick at least one business for this project.'
}

type FlagshipInput = { flagship?: boolean | null; figure?: unknown; scope?: unknown }

const hasText = (value: unknown): boolean => {
  if (typeof value === 'string') return value.trim().length > 0
  if (value && typeof value === 'object') return lexicalToText(value).trim().length > 0
  return false
}

/** A flagship project is shown with a headline, so it needs a figure or a summary. */
export function flagshipProblem({ flagship, figure, scope }: FlagshipInput): true | string {
  if (!flagship) return true
  const figureValue = (figure as { value?: unknown } | null | undefined)?.value
  if (hasText(figureValue) || hasText(scope)) return true
  return 'A flagship project needs a headline figure or a scope summary.'
}

/** SVG path data may only use absolute and relative move, line and close (the prototype's district shapes). */
export function svgPathProblem(path: string | null | undefined): true | string {
  const value = (path ?? '').trim()
  if (!value) return 'Path data is required.'
  if (!/^[Mm]/.test(value)) return 'Path data must start with M or m.'
  if (!/^(?:[MmLlZz]|-?\d+(?:\.\d+)?|[\s,])+$/.test(value)) {
    return 'Path data may only contain M, m, L, l, z and numbers.'
  }
  return true
}

type ConsentInput = { consentToPublish?: boolean | null; photo?: unknown; quote?: unknown }

/** A named person with a photo or a personal quote must have given consent to publish. */
export function consentProblem({ consentToPublish, photo, quote }: ConsentInput): true | string {
  const personal = Boolean(photo) || hasText(quote)
  if (personal && consentToPublish !== true) {
    return 'Consent to publish must be ticked for anyone shown with a photo or a personal quote.'
  }
  return true
}

type RedactionInput = {
  status?: string | null
  redactionChecked?: boolean | null
  redactionCheckedBy?: unknown
}

/** A document can only be published after a named reviewer ticked the redaction check. */
export function redactionProblem({
  status,
  redactionChecked,
  redactionCheckedBy,
}: RedactionInput): true | string {
  if (status !== 'published') return true
  if (redactionChecked !== true) {
    return 'Tick "Redaction checked" before publishing. A reviewer must confirm there are no contract values, PO numbers or personal details.'
  }
  if (!redactionCheckedBy) {
    return 'The reviewer who ticked "Redaction checked" must be recorded. Untick and tick again while signed in.'
  }
  return true
}

export const DOCUMENT_MAX_BYTES = 10 * 1024 * 1024

export function documentFileProblem({
  mimeType,
  filesize,
}: {
  mimeType?: string | null
  filesize?: number | null
}): true | string {
  if (mimeType && mimeType !== 'application/pdf') return 'Only PDF files can be uploaded.'
  if (typeof filesize === 'number' && filesize > DOCUMENT_MAX_BYTES) {
    const mb = (filesize / 1024 / 1024).toFixed(1)
    return `The file is ${mb} MB. The limit is 10 MB. Compress it, or split it.`
  }
  return true
}
