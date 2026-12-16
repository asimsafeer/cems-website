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
