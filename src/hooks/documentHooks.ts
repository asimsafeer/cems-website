import { ValidationError, type CollectionBeforeChangeHook } from 'payload'

import { documentFileProblem, redactionProblem } from '@/lib/integrity'

const fail = (
  message: string,
  path: string,
  req: Parameters<CollectionBeforeChangeHook>[0]['req'],
) => new ValidationError({ collection: 'documents', errors: [{ path, message }], req }, req.t)

/**
 * Records who ticked "Redaction checked" and when. The reviewer is always the signed-in user, never
 * a value sent by the client, and it is cleared when the box is unticked.
 */
export const stampRedactionReviewer: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  const checked = data.redactionChecked === true
  const was = originalDoc?.redactionChecked === true

  if (!checked) {
    return { ...data, redactionChecked: false, redactionCheckedBy: null, redactionCheckedAt: null }
  }
  if (was) {
    // Unchanged: keep the original reviewer and time, ignore anything the client sent.
    return {
      ...data,
      redactionCheckedBy: originalDoc?.redactionCheckedBy ?? null,
      redactionCheckedAt: originalDoc?.redactionCheckedAt ?? null,
    }
  }
  return {
    ...data,
    redactionCheckedBy: req.user?.id ?? null,
    redactionCheckedAt: new Date().toISOString(),
  }
}

/** A document cannot be published unless a named reviewer ticked the redaction check. */
export const requireRedactionToPublish: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
  req,
}) => {
  const merged = { ...originalDoc, ...data }
  const result = redactionProblem({
    status: merged._status,
    redactionChecked: merged.redactionChecked,
    redactionCheckedBy: merged.redactionCheckedBy,
  })
  if (result !== true) throw fail(result, 'redactionChecked', req)
  if (merged._status === 'published' && !merged.filename) {
    throw fail('Attach the redacted PDF before publishing.', 'file', req)
  }
  return data
}

/** The file must be a PDF of at most 10 MB. Checked whenever a new file arrives. */
export const requirePdfUnderLimit: CollectionBeforeChangeHook = ({ data, req }) => {
  if (!data.filename) return data
  const result = documentFileProblem({ mimeType: data.mimeType, filesize: data.filesize })
  if (result !== true) throw fail(result, 'file', req)
  return data
}
