/** Business choices on the Contact form. Order matches the form. Safe to import in the browser. */
export const ENQUIRY_BUSINESSES = [
  { label: 'CEMS Energy', value: 'energy' },
  { label: 'CEMS MEP', value: 'mep' },
  { label: 'CEMS O&M', value: 'om' },
  { label: 'Florid Hotel Kalam', value: 'hospitality' },
  { label: 'CEMS Poultry', value: 'poultry' },
  { label: 'Not sure', value: 'unsure' },
] as const

export const ENQUIRY_TYPES = [
  { label: 'New project', value: 'project' },
  { label: 'Partnership or frame agreement', value: 'partnership' },
  { label: 'Supply or purchase', value: 'supply' },
  { label: 'Hotel booking', value: 'hotel' },
  { label: 'Careers', value: 'careers' },
  { label: 'Something else', value: 'other' },
] as const

export type EnquiryBusiness = (typeof ENQUIRY_BUSINESSES)[number]['value']
export type EnquiryType = (typeof ENQUIRY_TYPES)[number]['value']

export const BUSINESS_VALUES = ENQUIRY_BUSINESSES.map((b) => b.value) as [
  EnquiryBusiness,
  ...EnquiryBusiness[],
]
export const TYPE_VALUES = ENQUIRY_TYPES.map((t) => t.value) as [EnquiryType, ...EnquiryType[]]

export const DEFAULT_BUSINESS: EnquiryBusiness = 'unsure'
export const DEFAULT_TYPE: EnquiryType = 'project'

export const isBusiness = (value: unknown): value is EnquiryBusiness =>
  typeof value === 'string' && (BUSINESS_VALUES as readonly string[]).includes(value)
export const isType = (value: unknown): value is EnquiryType =>
  typeof value === 'string' && (TYPE_VALUES as readonly string[]).includes(value)

/** The wording of the consent checkbox is stored with the enquiry as proof of what was agreed. */
export const CONSENT_TEXT =
  'I agree that CEMS may store my details and contact me about this enquiry.'
