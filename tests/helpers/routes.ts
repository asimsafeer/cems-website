/** Every public template, one address each: used by the accessibility, keyboard, SEO and header tests. */
export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/team',
  '/careers',
  '/contact',
  '/privacy',
  '/projects',
  '/projects/gabral-kalam-hydropower-plant',
  '/case-studies/solar-power-for-92-schools-and-health-centres',
  '/businesses/energy',
  '/businesses/mep',
  '/businesses/om',
  '/businesses/hospitality',
  '/businesses/poultry',
] as const

/** An address no page answers: renders the branded 404. */
export const MISSING_ROUTE = '/no-such-page/at-all'
