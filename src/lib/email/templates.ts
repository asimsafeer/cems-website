/**
 * Plain text and HTML bodies for the enquiry emails. Pure. Every visitor-supplied value passes
 * through `escapeHtml` before it reaches HTML, and subjects are stripped of line breaks.
 */

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/** A header value on one line, whatever the input. */
export const oneLine = (value: string): string => value.replace(/[\r\n\u2028\u2029]+/g, ' ').trim()

export type SubmissionEmailData = {
  reference: string
  name: string
  organisation: string
  email: string
  phone: string
  business: string
  type: string
  message: string
  /** Only for the hotel form. */
  stay?: {
    checkIn: string
    checkOut: string
    guests: number
    roomType: string
    packageName: string
  }
  estimate?: string
  submittedAt: string
}

export type Mail = { subject: string; text: string; html: string }

type Row = [label: string, value: string]

function rows(data: SubmissionEmailData): Row[] {
  const list: Row[] = [
    ['Reference', data.reference],
    ['Name', data.name],
    ['Organisation', data.organisation],
    ['Email', data.email],
    ['Phone', data.phone],
    ['Business', data.business],
    ['Enquiry type', data.type],
  ]
  if (data.stay) {
    list.push(
      ['Check in', data.stay.checkIn],
      ['Check out', data.stay.checkOut],
      ['Guests', String(data.stay.guests)],
      ['Room type', data.stay.roomType],
      ['Package', data.stay.packageName],
    )
  }
  if (data.estimate) list.push(['Solar estimate', data.estimate])
  list.push(['Received', data.submittedAt])
  return list.filter(([, value]) => value !== '')
}

const shell = (title: string, body: string): string =>
  `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#1e1e1e;line-height:1.5">` +
  `<h2 style="margin:0 0 12px">${escapeHtml(title)}</h2>${body}</body></html>`

const table = (list: Row[]): string =>
  `<table cellpadding="6" style="border-collapse:collapse">${list
    .map(
      ([label, value]) =>
        `<tr><th align="left" valign="top" style="border-bottom:1px solid #ddd">${escapeHtml(label)}</th>` +
        `<td style="border-bottom:1px solid #ddd">${escapeHtml(value)}</td></tr>`,
    )
    .join('')}</table>`

const messageBlock = (message: string): string =>
  `<p style="margin:16px 0 4px"><strong>Message</strong></p>` +
  `<div style="white-space:pre-wrap;border-left:3px solid #f26a1b;padding-left:12px">${escapeHtml(message)}</div>`

/** To the business inbox. `replyTo` is set by the caller to the sender. */
export function buildNotification(
  data: SubmissionEmailData,
  options: { subject: string; adminUrl?: string },
): Mail {
  const list = rows(data)
  const subject = oneLine(`${options.subject} (${data.reference})`)
  const text =
    list.map(([label, value]) => `${label}: ${value}`).join('\n') +
    `\n\nMessage:\n${data.message}` +
    (options.adminUrl ? `\n\nOpen in the admin: ${options.adminUrl}` : '')
  const link = options.adminUrl
    ? `<p><a href="${escapeHtml(options.adminUrl)}">Open in the admin</a></p>`
    : ''
  return {
    subject,
    text,
    html: shell(
      options.subject,
      `${table(list)}${messageBlock(data.message)}${link}<p style="color:#666">Reply to this email to answer ${escapeHtml(data.name)} directly.</p>`,
    ),
  }
}

/** To the sender, from the verified domain. */
export function buildAutoReply(
  data: SubmissionEmailData,
  options: { businessName: string; wording: string; siteName: string },
): Mail {
  const subject = oneLine(`We received your message (${data.reference})`)
  const intro = `Hello ${oneLine(data.name)},`
  const text = [
    intro,
    '',
    `Thank you for contacting ${options.siteName}. Your message to ${options.businessName} is saved under reference ${data.reference}.`,
    options.wording,
    '',
    'Your message:',
    data.message,
    '',
    options.siteName,
  ]
    .filter((line, index, all) => line !== '' || all[index - 1] !== '')
    .join('\n')
  const html = shell(
    'We received your message',
    `<p>${escapeHtml(intro)}</p>` +
      `<p>Thank you for contacting ${escapeHtml(options.siteName)}. Your message to ${escapeHtml(options.businessName)} is saved under reference <strong>${escapeHtml(data.reference)}</strong>.</p>` +
      (options.wording ? `<p>${escapeHtml(options.wording)}</p>` : '') +
      messageBlock(data.message) +
      `<p style="color:#666">${escapeHtml(options.siteName)}</p>`,
  )
  return { subject, text, html }
}

/** To the admins, when delivery keeps failing. */
export function buildAdminAlert(args: {
  reference: string
  kind: 'enquiry' | 'application'
  reason: string
  adminUrl: string
}): Mail {
  const subject = oneLine(`Email delivery failed for ${args.kind} ${args.reference}`)
  const text = `The ${args.kind} ${args.reference} is saved, but its emails could not be sent after several tries.\nReason: ${args.reason}\nOpen it: ${args.adminUrl}`
  return {
    subject,
    text,
    html: shell(
      'Email delivery failed',
      `<p>The ${escapeHtml(args.kind)} <strong>${escapeHtml(args.reference)}</strong> is saved, but its emails could not be sent after several tries.</p>` +
        `<p>Reason: ${escapeHtml(args.reason)}</p><p><a href="${escapeHtml(args.adminUrl)}">Open it in the admin</a></p>`,
    ),
  }
}

export type ApplicationEmailData = {
  reference: string
  name: string
  email: string
  phone: string
  jobTitle: string
  coverNote: string
  cvName: string
  submittedAt: string
}

/**
 * To the HR inbox. No attachment: the CV stays in private storage and is opened from the admin
 * (the link asks for a sign-in).
 */
export function buildApplicationNotification(
  data: ApplicationEmailData,
  options: { adminUrl: string },
): Mail {
  const list: Row[] = (
    [
      ['Reference', data.reference],
      ['Name', data.name],
      ['Email', data.email],
      ['Phone', data.phone],
      ['Applying for', data.jobTitle],
      ['CV file', data.cvName],
      ['Received', data.submittedAt],
    ] as Row[]
  ).filter(([, value]) => value !== '')
  const subject = oneLine(`New job application: ${data.jobTitle} (${data.reference})`)
  const text =
    list.map(([label, value]) => `${label}: ${value}`).join('\n') +
    (data.coverNote ? `\n\nCover note:\n${data.coverNote}` : '') +
    `\n\nOpen the application and the CV in the admin (sign-in required): ${options.adminUrl}`
  return {
    subject,
    text,
    html: shell(
      'New job application',
      `${table(list)}${data.coverNote ? messageBlock(data.coverNote).replace('Message', 'Cover note') : ''}` +
        `<p><a href="${escapeHtml(options.adminUrl)}">Open the application and the CV in the admin</a> (sign-in required)</p>` +
        `<p style="color:#666">Reply to this email to answer ${escapeHtml(data.name)} directly.</p>`,
    ),
  }
}

/** To the applicant, from the verified domain. */
export function buildApplicationAutoReply(
  data: ApplicationEmailData,
  options: { siteName: string; wording: string },
): Mail {
  const subject = oneLine(`We received your application (${data.reference})`)
  const intro = `Hello ${oneLine(data.name)},`
  const text = [
    intro,
    '',
    `Thank you for applying to ${options.siteName}${data.jobTitle ? ` for ${data.jobTitle}` : ''}. Your application is saved under reference ${data.reference}.`,
    options.wording,
    '',
    options.siteName,
  ]
    .filter((line, index, all) => line !== '' || all[index - 1] !== '')
    .join('\n')
  const html = shell(
    'We received your application',
    `<p>${escapeHtml(intro)}</p>` +
      `<p>Thank you for applying to ${escapeHtml(options.siteName)}${data.jobTitle ? ` for ${escapeHtml(data.jobTitle)}` : ''}. Your application is saved under reference <strong>${escapeHtml(data.reference)}</strong>.</p>` +
      (options.wording ? `<p>${escapeHtml(options.wording)}</p>` : '') +
      `<p style="color:#666">${escapeHtml(options.siteName)}</p>`,
  )
  return { subject, text, html }
}
