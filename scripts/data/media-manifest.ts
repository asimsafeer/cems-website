/**
 * What the prototype does not say about its images: who owns them, what to credit, where the
 * focal point is, and the alt text it never wrote. Everything else (alt text that exists, where
 * an image is used) comes from the prototype itself via scripts/out/image-refs.json.
 *
 * Rights are decided here, in one place, and listed in docs/media-rights.md. An image that is
 * not named below is treated as ours (`own`): the approved prototype shows it as CEMS work.
 * Anything web-sourced is `needs-clearing`: the media rights gate then keeps it off published
 * pages until CEMS replaces it or records a licence.
 */
export type Rights = 'own' | 'licensed' | 'public-domain' | 'needs-clearing'

export type MediaOverride = {
  rights?: Rights
  credit?: string
  /** Private note for staff: where the file came from. */
  sourceNote?: string
  /** Private: who is clearing the rights while it is `needs-clearing`. */
  clearingOwner?: string
  /** Alt text to use instead of (or because there is none in) the prototype. */
  alt?: string
  decorative?: boolean
  hero?: boolean
  /** Focal point in percent, from the prototype's `object-position`. */
  focal?: { x: number; y: number }
}

/** Placeholder until CEMS names a person; shown on the dashboard next to each pending image. */
const OWNER = 'CEMS business development (name to be confirmed)'

const webSourced = (credit: string, sourceNote: string): MediaOverride => ({
  rights: 'needs-clearing',
  credit,
  sourceNote,
  clearingOwner: OWNER,
})

export const MEDIA_OVERRIDES: Record<string, MediaOverride> = {
  // Web-sourced: phase 3 task 6. Replace with CEMS photos or record a licence.
  'mataltan-hydro.jpg': webSourced(
    'Photo: Gorkin-Matiltan Hydropower Project, via Facebook',
    'Credited to the project on Facebook in the prototype. No licence on file.',
  ),
  'ikd-peshawar.jpg': webSourced(
    'Photo: Institute of Kidney Diseases, Peshawar',
    'Credited to IKD in the prototype. No licence on file.',
  ),
  'fc-hospital.jpg': webSourced(
    'Photo: Radio Pakistan',
    'Credited to Radio Pakistan in the prototype. No licence on file.',
  ),
  'haval-showroom.jpg': webSourced(
    'Photo: Business Recorder',
    'Credited to Business Recorder in the prototype. No licence on file.',
  ),
  'saif-star-tower.jpg': webSourced(
    'Image: Saif Group / H-MAK',
    'A rendering, not a photo of the finished building. Credited to Saif Group and H-MAK in the prototype. No licence on file.',
  ),
  'brt-escalators.jpg': webSourced(
    'Photo via SkyscraperCity',
    'Credited "via SkyscraperCity" in the prototype. No licence on file.',
  ),
  'brt-station-night.jpg': webSourced(
    'Photo via Pinterest',
    'Credited "via Pinterest" in the prototype. No licence on file.',
  ),

  'kkia-riyadh-aerial.jpg': {
    rights: 'public-domain',
    credit: 'Photo: U.S. Air Force, public domain, via Wikimedia Commons',
    sourceNote:
      'U.S. Air Force photograph on Wikimedia Commons (public domain). Keep the credit line.',
  },

  // Hero images: new alt text where the prototype gave none, and the 300 KB limit does not apply.
  'brt-platform-screen-doors.jpg': {
    hero: true,
    alt: 'A CEMS technician servicing a platform screen door at a Peshawar BRT station',
  },
  'florid-day.jpg': {
    hero: true,
    alt: 'Florid Hotel Kalam with its lawns and the mountains behind',
  },
  'naguman-sheds.jpg': {
    hero: true,
    alt: 'Solar panels on the roofs of the Naguman poultry sheds',
    focal: { x: 50, y: 30 },
  },
  'hosp/florid-night.jpg': { hero: true, focal: { x: 18, y: 50 } },

  // Focal points from the prototype's object-position.
  'naguman-shed-2.jpg': { focal: { x: 50, y: 85 } },
  'shed-team.jpg': { focal: { x: 50, y: 30 } },

  // Logos with no alt text in the prototype (it marks them decorative next to the business name).
  'cems-energy.png': { alt: 'CEMS Energy logo' },
  'cems-energy-dark.png': { alt: 'CEMS Energy logo, dark version for light backgrounds' },
  'cems-mep.png': { alt: 'CEMS MEP logo' },
  'cems-om.png': { alt: 'CEMS O&M logo' },
  'cems-hospitality.png': { alt: 'CEMS Hospitality logo' },
  'cems-poultry.png': { alt: 'CEMS Poultry logo' },
  'florid-hotel-kalam.png': { alt: 'Florid Hotel Kalam logo' },
  'cems-gear.png': { decorative: true },
}

/** Client and partner logos: the clients' own marks. Display permission is tracked on the client. */
export const CLIENT_LOGO: MediaOverride = {
  rights: 'licensed',
  sourceNote:
    'The client\'s or partner\'s own mark. Permission to display it is still to be confirmed with CEMS (plan README section 5, item 2), so the client stays out of the logo banner until its "Show in the logo banner" box is ticked.',
}

/** The ten Sustainable Development Goal icons. */
export const GOAL_ICON: MediaOverride = {
  rights: 'licensed',
  credit: 'United Nations Sustainable Development Goals',
  sourceNote:
    'Official UN SDG icon, used under the UN guidelines for the SDG icons (no endorsement implied).',
}

export const DEFAULT_PHOTO_CREDIT = 'Photo: CEMS'
