/** Fixed wording of the Contact form (the editable copy lives in the Contact page global). */
export const CONTACT_LABELS = {
  business: 'Which business is this about?',
  type: 'What is it about?',
  name: 'Your name',
  organisation: 'Organisation',
  email: 'Email',
  phone: 'Phone number',
  message: 'Your message',
  required: 'required',
  consent: 'I agree that CEMS may store these details and use them to reply to my enquiry.',
  privacyBefore: 'Read how we use your details in the',
  privacyLink: 'privacy notice',
  send: 'Send enquiry',
  sending: 'Sending…',
  errorsIntro: 'Please check the highlighted fields.',
  errors: {
    name: 'Please tell us your name (at least 2 letters).',
    organisation: 'Keep the organisation name under 150 characters.',
    email: 'Please enter a valid email address.',
    phone: 'Use digits, spaces, + and dashes only.',
    business: 'Choose a business.',
    type: 'Choose what this is about.',
    message: 'Please add a message of at least 5 characters (no more than 5,000).',
    consent: 'Tick the box so we may reply to you.',
  } as Record<string, string>,
  successTitle: 'Thank you, we have your message',
  successDefault:
    'Your message is with the team and they will reply to the email address you gave.',
  reference: 'Your reference number:',
  another: 'Send another message',
  failedTitle: 'We could not send your message',
  failedDefault:
    'Something went wrong on our side. Your message is still in the form. Please try again.',
  retry: 'Try again',
  verificationFailed:
    'We could not confirm that this was sent by a person. Reload the page and try again.',
  rateLimited:
    'Too many messages were sent from this connection. Please try again in {minutes} minutes.',
  noScriptNote: 'Sending works without scripts too.',
  hint: 'Guidance',
} as const
