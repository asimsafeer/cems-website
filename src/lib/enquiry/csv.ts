/**
 * CSV for the enquiry export. A cell that starts with = + - @ or a tab/return would be run as a
 * formula by a spreadsheet, so it gets a leading apostrophe; quotes are doubled.
 */
export function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export const csvRow = (cells: unknown[]): string => cells.map(csvCell).join(',')

export const ENQUIRY_CSV_HEADER = [
  'Reference',
  'Received',
  'Name',
  'Organisation',
  'Email',
  'Phone',
  'Business',
  'Type',
  'Status',
  'Message',
  'Team email',
  'Auto-reply',
  'Notes',
]

type EnquiryRow = {
  reference: string
  createdAt: string
  name: string
  organisation?: string | null
  email: string
  phone?: string | null
  business: string
  type: string
  status: string
  message: string
  notification?: { status?: string | null } | null
  autoReply?: { status?: string | null } | null
  internalNotes?: string | null
}

export const enquiryCsvRow = (e: EnquiryRow): string =>
  csvRow([
    e.reference,
    e.createdAt,
    e.name,
    e.organisation,
    e.email,
    e.phone,
    e.business,
    e.type,
    e.status,
    e.message,
    e.notification?.status,
    e.autoReply?.status,
    e.internalNotes,
  ])

export const APPLICATION_CSV_HEADER = [
  'Reference',
  'Received',
  'Name',
  'Email',
  'Phone',
  'Applied for',
  'Status',
  'Cover note',
  'Emails sent',
  'Notes',
]

type ApplicationRow = {
  reference: string
  createdAt: string
  name: string
  email: string
  phone?: string | null
  jobTitle?: string | null
  status: string
  coverNote?: string | null
  delivery?: { state?: string | null } | null
  internalNotes?: string | null
}

export const applicationCsvRow = (a: ApplicationRow): string =>
  csvRow([
    a.reference,
    a.createdAt,
    a.name,
    a.email,
    a.phone,
    a.jobTitle,
    a.status,
    a.coverNote,
    a.delivery?.state,
    a.internalNotes,
  ])
