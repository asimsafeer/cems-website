/**
 * Which public pages and cache tags depend on which collection or global (phase-02 task 10).
 * Pure: given the saved document and the one before it, return what to revalidate. The hook that
 * runs it (src/hooks/revalidate.ts) resolves business and project slugs first and calls Next.
 *
 * Contract for the pages built in Phases 4 to 8: every data read must carry the tags listed here
 * (`collection_<slug>` for collections, `global_<slug>` for globals, `<collection>_<docSlug>` for one
 * document) so a tag revalidation reaches it. See docs/revalidation.md.
 */

export type PathRef = { path: string; type?: 'page' | 'layout' }
export type RevalidationPlan = { paths: PathRef[]; tags: string[] }

export type Doc = Record<string, unknown> | null | undefined

/** Ids a hook must turn into slugs before planning. */
export type Dependencies = { businessIds: (number | string)[]; projectIds: (number | string)[] }

/** id -> slug, for the ids named in `Dependencies`. */
export type Lookups = {
  businessSlugs: Record<string, string>
  projectSlugs: Record<string, string>
}

type Rule = {
  /** Documents of this slug have no public output; the reason is recorded for the completeness test. */
  none?: string
  /** Extra ids to resolve to slugs. */
  dependencies?: (doc: Doc, previous: Doc) => Dependencies
  plan?: (args: { doc: Doc; previous: Doc; lookups: Lookups }) => Partial<RevalidationPlan>
}

const HOME: PathRef = { path: '/' }
/** Every business page (the dynamic route), for content shown on more than one of them. */
const ALL_BUSINESS_PAGES: PathRef = { path: '/businesses/[slug]', type: 'page' }
const EVERYTHING: PathRef = { path: '/', type: 'layout' }
/** Every project and case-study page: each shows lists of the others (other projects in the sector, previous and next story). */
const ALL_PROJECT_PAGES: PathRef = { path: '/projects/[slug]', type: 'page' }
const ALL_CASE_PAGES: PathRef = { path: '/case-studies/[slug]', type: 'page' }

const slugOf = (doc: Doc): string | null => {
  const value = doc?.slug
  return typeof value === 'string' && value ? value : null
}

const idOf = (value: unknown): number | string | null => {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (value && typeof value === 'object' && 'id' in value)
    return idOf((value as { id: unknown }).id)
  return null
}

const idsOf = (value: unknown): (number | string)[] =>
  (Array.isArray(value) ? value : [value])
    .map(idOf)
    .filter((id): id is number | string => id !== null)

const unique = <T>(items: T[]): T[] => [...new Set(items)]

const noDeps: Dependencies = { businessIds: [], projectIds: [] }

/** `/prefix/<slug>` for the current slug and, when it was renamed, the old one. */
const slugPaths = (prefix: string, doc: Doc, previous: Doc): PathRef[] =>
  unique([slugOf(doc), slugOf(previous)].filter((s): s is string => Boolean(s))).map((slug) => ({
    path: `${prefix}/${slug}`,
  }))

const docTags = (collection: string, doc: Doc, previous: Doc): string[] =>
  unique([slugOf(doc), slugOf(previous)].filter((s): s is string => Boolean(s))).map(
    (slug) => `${collection}_${slug}`,
  )

const businessPaths = (ids: (number | string)[], lookups: Lookups): PathRef[] =>
  ids
    .map((id) => lookups.businessSlugs[String(id)])
    .filter((slug): slug is string => Boolean(slug))
    .map((slug) => ({ path: `/businesses/${slug}` }))

const simple = (paths: PathRef[]): Rule => ({ plan: () => ({ paths }) })

export const COLLECTION_RULES: Record<string, Rule> = {
  businesses: {
    plan: ({ doc, previous }) => ({
      paths: [
        ...slugPaths('/businesses', doc, previous),
        HOME,
        { path: '/about' },
        { path: '/team' },
        { path: '/projects' },
        { path: '/contact' },
        ALL_BUSINESS_PAGES, // every page lists "other businesses"
      ],
      tags: [...docTags('businesses', doc, previous), 'sitemap'],
    }),
  },
  projects: {
    dependencies: (doc, previous) => ({
      businessIds: unique([...idsOf(doc?.businesses), ...idsOf(previous?.businesses)]),
      projectIds: [],
    }),
    plan: ({ doc, previous, lookups }) => {
      const featured = doc?.featuredOnHome === true || previous?.featuredOnHome === true
      return {
        paths: [
          { path: '/projects' },
          ...slugPaths('/projects', doc, previous),
          ALL_PROJECT_PAGES, // "Other projects in this sector" lists
          ALL_CASE_PAGES, // a story links to its related project
          ...(featured ? [HOME] : []),
          ...businessPaths(
            unique([...idsOf(doc?.businesses), ...idsOf(previous?.businesses)]),
            lookups,
          ),
        ],
        tags: [...docTags('projects', doc, previous), 'sitemap'],
      }
    },
  },
  'case-studies': {
    dependencies: (doc, previous) => ({
      businessIds: [],
      projectIds: unique([...idsOf(doc?.relatedProject), ...idsOf(previous?.relatedProject)]),
    }),
    plan: ({ doc, previous, lookups }) => ({
      paths: [
        { path: '/projects' },
        ...slugPaths('/case-studies', doc, previous),
        ALL_CASE_PAGES, // previous and next story
        ALL_PROJECT_PAGES, // a project links to its story
        ...unique([...idsOf(doc?.relatedProject), ...idsOf(previous?.relatedProject)])
          .map((id) => lookups.projectSlugs[String(id)])
          .filter((slug): slug is string => Boolean(slug))
          .map((slug) => ({ path: `/projects/${slug}` })),
      ],
      tags: [...docTags('case-studies', doc, previous), 'sitemap'],
    }),
  },
  documents: {
    dependencies: (doc, previous) => ({
      businessIds: [],
      projectIds: unique([...idsOf(doc?.project), ...idsOf(previous?.project)]),
    }),
    plan: ({ doc, previous, lookups }) => ({
      paths: [
        { path: '/projects' },
        ...unique([...idsOf(doc?.project), ...idsOf(previous?.project)])
          .map((id) => lookups.projectSlugs[String(id)])
          .filter((slug): slug is string => Boolean(slug))
          .map((slug) => ({ path: `/projects/${slug}` })),
      ],
    }),
  },
  clients: simple([HOME, { path: '/projects' }, ALL_BUSINESS_PAGES]),
  people: simple([{ path: '/team' }, { path: '/about' }, ALL_BUSINESS_PAGES]),
  units: simple([{ path: '/team' }]),
  milestones: simple([{ path: '/about' }, ALL_BUSINESS_PAGES]),
  recognitions: simple([HOME, { path: '/projects' }]),
  issuers: simple([HOME, { path: '/projects' }]),
  districts: simple([{ path: '/about' }, ALL_BUSINESS_PAGES]),
  locations: simple([{ path: '/about' }, ALL_BUSINESS_PAGES]),
  sdgs: simple([HOME, { path: '/about' }, ALL_BUSINESS_PAGES]),
  faqs: simple([{ path: '/contact' }, { path: '/careers' }, { path: '/businesses/hospitality' }]),
  jobs: simple([{ path: '/careers' }]),
  rooms: simple([{ path: '/businesses/hospitality' }]),
  facilities: simple([{ path: '/businesses/hospitality' }]),
  differentiators: simple([{ path: '/businesses/hospitality' }]),
  experiences: simple([{ path: '/businesses/hospitality' }]),
  packages: simple([{ path: '/businesses/hospitality' }]),
  reviews: simple([{ path: '/businesses/hospitality' }]),
  'kalam-places': simple([{ path: '/businesses/hospitality' }]),
  'kalam-distances': simple([{ path: '/businesses/hospitality' }]),
  farms: simple([{ path: '/businesses/poultry' }, { path: '/about' }]),
  'biosecurity-zones': simple([{ path: '/businesses/poultry' }]),
  'environment-items': simple([{ path: '/businesses/poultry' }]),
  'cycle-steps': simple([{ path: '/businesses/poultry' }]),
  // An image can appear anywhere; its alt text, credit or rights status can change what is shown.
  media: simple([EVERYTHING]),

  enquiries: { none: 'Private submissions, never rendered publicly.' },
  applications: { none: 'Private submissions, never rendered publicly.' },
  'rate-limits': { none: 'Form rate-limit counters, never rendered.' },
  users: { none: 'Staff accounts, never rendered publicly.' },
  redirects: { none: 'Handled by the redirects plugin hook, which revalidates the redirects tag.' },
  pages: { none: 'Payload website template; has its own revalidation hook.' },
  posts: { none: 'Payload website template; has its own revalidation hook.' },
  categories: { none: 'Payload website template.' },
}

export const GLOBAL_RULES: Record<string, Rule> = {
  'site-settings': simple([EVERYTHING]), // header, footer and contact details on every page
  navigation: simple([EVERYTHING]),
  stats: simple([EVERYTHING]), // a figure can appear on any page
  'solar-estimator': simple([{ path: '/businesses/energy' }]),
  home: simple([HOME]),
  about: simple([{ path: '/about' }, HOME]), // the values list is shared with Home
  'team-page': simple([{ path: '/team' }]),
  'contact-page': simple([{ path: '/contact' }]),
  'projects-page': simple([{ path: '/projects' }]),
  'careers-page': simple([{ path: '/careers' }]),
  'privacy-page': simple([{ path: '/privacy' }]),
  header: { none: 'Payload website template; has its own revalidation hook.' },
  footer: { none: 'Payload website template; has its own revalidation hook.' },
}

export type Subject = { kind: 'collection' | 'global'; slug: string }

const rulesFor = (subject: Subject): Rule | undefined =>
  (subject.kind === 'collection' ? COLLECTION_RULES : GLOBAL_RULES)[subject.slug]

/** The explicit reason a slug has no public output, or undefined when it does (or is not mapped). */
export const noPublicOutputReason = (subject: Subject): string | undefined =>
  rulesFor(subject)?.none

export const isMapped = (subject: Subject): boolean => rulesFor(subject) !== undefined

export function dependenciesFor(subject: Subject, doc: Doc, previous: Doc): Dependencies {
  return rulesFor(subject)?.dependencies?.(doc, previous) ?? noDeps
}

const dedupePaths = (paths: PathRef[]): PathRef[] => {
  const seen = new Set<string>()
  return paths.filter((ref) => {
    const key = `${ref.type ?? 'page'}:${ref.path}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function planRevalidation(
  subject: Subject,
  doc: Doc,
  previous: Doc,
  lookups: Lookups = { businessSlugs: {}, projectSlugs: {} },
): RevalidationPlan {
  const rule = rulesFor(subject)
  if (!rule || rule.none) return { paths: [], tags: [] }
  const part = rule.plan?.({ doc, previous, lookups }) ?? {}
  const base =
    subject.kind === 'collection' ? `collection_${subject.slug}` : `global_${subject.slug}`
  return {
    paths: dedupePaths(part.paths ?? []),
    tags: unique([base, ...(part.tags ?? [])]),
  }
}
