/** Sector and region choices for projects: one list for the admin, the importer and the public pages. */

export const PROJECT_SECTORS = [
  'Healthcare',
  'Commercial',
  'Hydropower',
  'Residential',
  'Humanitarian',
  'Public buildings',
  'Own operations',
  'Transport',
  'Health and education',
  'Industry',
  'Research and policy',
  'Infrastructure',
].map((label) => ({ label, value: label.toLowerCase().replaceAll(' ', '-') }))

/** `oman` is the country; the O&M business key is `om`. Distinct names avoid the clash in the prototype. */
export const PROJECT_REGIONS = [
  { label: 'Khyber Pakhtunkhwa', value: 'kp' },
  { label: 'Punjab', value: 'pj' },
  { label: 'Balochistan', value: 'bl' },
  { label: 'Sindh', value: 'sd' },
  { label: 'Azad Jammu and Kashmir', value: 'ajk' },
  { label: 'Gilgit-Baltistan', value: 'gb' },
  { label: 'Islamabad', value: 'ict' },
  { label: 'Several regions', value: 'multi' },
  { label: 'Saudi Arabia', value: 'sa' },
  { label: 'Oman', value: 'oman' },
]
