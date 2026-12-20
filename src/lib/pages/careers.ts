import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import {
  type LinkView,
  type SectionView,
  type SeoView,
  linkView,
  populated,
  sectionView,
  seoView,
} from './shared'
import { text } from './common'

export type JobView = {
  id: number
  title: string
  business: string
  location: string
  type: string
  /** ISO date and a printable form, or null for a job with no closing date. */
  closes: { iso: string; label: string } | null
  description: DefaultTypedEditorState | null
}

export type CareersData = {
  seo: SeoView
  hero: { title: string; titleAccent: string; lead: string }
  intro: DefaultTypedEditorState | null
  roles: SectionView
  noRolesText: string
  jobs: JobView[]
  apply: SectionView
  successMessage: string
  errorMessage: string
  cta: { heading: string; text: string; button: LinkView | null }
}

export const CAREERS_TAGS = [
  'global_careers-page',
  'collection_jobs',
  'collection_businesses',
]

const TYPE_LABELS: Record<string, string> = {
  'full-time': 'Full time',
  'part-time': 'Part time',
  contract: 'Contract',
  internship: 'Internship',
}

export const formatDay = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

/** Midnight UTC today: a job that closes today is still open all day. */
export const startOfToday = (now: number): string => new Date(now).toISOString().slice(0, 10)

async function loadCareers(draft: boolean, now: number): Promise<CareersData> {
  const payload = await getPayload({ config })
  const access = { draft, overrideAccess: draft } as const
  const [page, jobs] = await Promise.all([
    payload.findGlobal({ slug: 'careers-page', depth: 0, ...access }),
    payload.find({
      collection: 'jobs',
      depth: 1,
      limit: 100,
      pagination: false,
      sort: '-updatedAt',
      where: {
        and: [
          { open: { equals: true } },
          {
            or: [
              { closes: { exists: false } },
              { closes: { greater_than_equal: `${startOfToday(now)}T00:00:00.000Z` } },
            ],
          },
        ],
      },
      ...access,
    }),
  ])

  return {
    seo: seoView(page.meta),
    hero: {
      title: text(page.hero?.title),
      titleAccent: text(page.hero?.titleAccent),
      lead: text(page.hero?.lead),
    },
    intro: (page.intro as DefaultTypedEditorState | null | undefined) ?? null,
    roles: sectionView(page.roles),
    noRolesText: text(page.noRolesText),
    jobs: jobs.docs.map((job) => ({
      id: job.id,
      title: job.title,
      business: populated<{ name: string }>(job.business)?.name ?? '',
      location: job.location,
      type: TYPE_LABELS[job.type] ?? job.type,
      closes: job.closes ? { iso: job.closes, label: formatDay(job.closes) } : null,
      description: (job.description as DefaultTypedEditorState | null | undefined) ?? null,
    })),
    apply: sectionView(page.apply),
    successMessage: text(page.successMessage),
    errorMessage: text(page.errorMessage),
    cta: {
      heading: text(page.cta?.heading),
      text: text(page.cta?.text),
      button: linkView(page.cta?.button),
    },
  }
}

// A job disappears after its closing date: the cached page is renewed at least hourly.
const cachedCareers = unstable_cache(() => loadCareers(false, Date.now()), ['page-careers'], {
  tags: CAREERS_TAGS,
  revalidate: 3600,
})

export const getCareersData = (draft = false): Promise<CareersData> =>
  draft ? loadCareers(true, Date.now()) : cachedCareers()
