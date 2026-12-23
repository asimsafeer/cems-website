/**
 * The ten pages of the static prototype and where they live now (plan Phase 3, task 9). Old links,
 * bookmarks and search results keep working: each answers with a permanent redirect (301).
 *
 * An old link with an anchor, such as `/contact.html#enquiry`, needs no row of its own: the browser
 * never sends the part after `#` to the server, and it carries that part over to the new address,
 * so `/contact.html#enquiry` lands on `/contact#enquiry`.
 *
 * `next.config.ts` serves these; the content importer also writes them into the `redirects`
 * collection so editors can see them in the admin.
 */
export const LEGACY_REDIRECTS: readonly { from: string; to: string }[] = [
  { from: '/index.html', to: '/' },
  { from: '/about.html', to: '/about' },
  { from: '/team.html', to: '/team' },
  { from: '/energy.html', to: '/businesses/energy' },
  { from: '/mep.html', to: '/businesses/mep' },
  { from: '/om.html', to: '/businesses/om' },
  { from: '/hospitality.html', to: '/businesses/hospitality' },
  { from: '/poultry.html', to: '/businesses/poultry' },
  { from: '/projects.html', to: '/projects' },
  { from: '/contact.html', to: '/contact' },
]

/**
 * The pages of the WordPress site that cemsglobal.org served before this one (its sitemap, December
 * 2026), each sent to the closest page here. WordPress addresses end in a slash: Next.js drops it
 * first (308), then the 301 below applies.
 *
 * Not in the `redirects` collection: the importer and its count check cover the prototype's ten only.
 */
export const WORDPRESS_REDIRECTS: readonly { from: string; to: string }[] = [
  { from: '/about-us', to: '/about' },
  { from: '/contact-us-2', to: '/contact' },
  // Services
  { from: '/cems-services/building-and-infrastructure', to: '/businesses/mep' },
  { from: '/cems-services/energy-management', to: '/businesses/energy' },
  { from: '/cems-services/environmental-services', to: '/businesses/energy' },
  { from: '/cems-services/livestock', to: '/businesses/poultry' },
  { from: '/cems-services/operation-and-maintenance', to: '/businesses/om' },
  { from: '/cems-services/renewable-energy', to: '/businesses/energy' },
  // Projects
  // The clean cooking study has no page of its own here.
  { from: '/cems-projects/clean-cooking-and-electricity', to: '/businesses/energy' },
  {
    from: '/cems-projects/consultancy-services',
    to: '/projects/short-term-energy-solutions-market-surveys-and-tenders',
  },
  {
    from: '/cems-projects/ems-implementation',
    to: '/projects/iso-50001-energy-management-at-nine-sites',
  },
  {
    from: '/cems-projects/energy-baseline',
    to: '/projects/energy-baseline-survey-in-refugee-villages',
  },
  {
    from: '/cems-projects/feasibility-survey',
    to: '/projects/feasibility-surveys-for-energy-in-refugee-villages',
  },
  {
    from: '/cems-projects/frame-agreement-provision-of-solar-system-design-and-consultancy-services-for-unhcr-offices-in-pakistan',
    to: '/projects/solar-for-92-health-and-education-facilities',
  },
  {
    from: '/cems-projects/micro-hydro-power-projects',
    to: '/projects/distributed-energy-and-poverty-research-in-rural-kp',
  },
  {
    from: '/cems-projects/transpeshawar',
    to: '/projects/peshawar-brt-generators-dewatering-pumps-and-fuel-supply',
  },
]

/** Every fixed redirect, served by `next.config.ts` ahead of the editors' own. */
export const FIXED_REDIRECTS: readonly { from: string; to: string }[] = [
  ...LEGACY_REDIRECTS,
  ...WORDPRESS_REDIRECTS,
]
