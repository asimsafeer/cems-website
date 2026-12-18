import config from '@payload-config'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const cache = vi.hoisted(() => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))
vi.mock('next/cache', () => cache)

import {
  revalidateCollectionAfterChange,
  revalidateCollectionAfterDelete,
  revalidateFor,
  revalidateGlobalAfterChange,
} from '@/hooks/revalidate'
import {
  COLLECTION_RULES,
  GLOBAL_RULES,
  dependenciesFor,
  isMapped,
  noPublicOutputReason,
  planRevalidation,
  type Lookups,
} from '@/lib/revalidationMap'

const lookups: Lookups = {
  businessSlugs: { '1': 'energy', '2': 'om', '3': 'mep' },
  projectSlugs: { '10': 'solar-for-hmc', '11': 'other-project' },
}
const col = (slug: string) => ({ kind: 'collection' as const, slug })
const glob = (slug: string) => ({ kind: 'global' as const, slug })
const paths = (plan: ReturnType<typeof planRevalidation>) => plan.paths.map((p) => p.path)

describe('every collection and global is accounted for', () => {
  it('maps every registered collection and global, or says why it has no public output', async () => {
    const built = await config
    const unmapped = [
      ...built.collections.filter((c) => !isMapped(col(c.slug))).map((c) => `collection ${c.slug}`),
      ...built.globals.filter((g) => !isMapped(glob(g.slug))).map((g) => `global ${g.slug}`),
    ]
    // Payload's own internal collections (preferences, locks, jobs, folders, kv, migrations) are not content.
    expect(unmapped.filter((name) => !/payload-|search|forms|form-submissions/.test(name))).toEqual(
      [],
    )
  })

  it('every "none" entry carries a reason', () => {
    for (const [slug, rule] of [
      ...Object.entries(COLLECTION_RULES),
      ...Object.entries(GLOBAL_RULES),
    ]) {
      if (rule.none) expect(rule.none.length, slug).toBeGreaterThan(10)
    }
    expect(noPublicOutputReason(col('enquiries'))).toMatch(/Private/)
  })

  it('every public rule revalidates something and tags itself', () => {
    for (const [slug, rule] of Object.entries(COLLECTION_RULES)) {
      if (rule.none) continue
      const plan = planRevalidation(col(slug), { slug: 'x', _status: 'published' }, null, lookups)
      expect(plan.paths.length, slug).toBeGreaterThan(0)
      expect(plan.tags, slug).toContain(`collection_${slug}`)
    }
    for (const [slug, rule] of Object.entries(GLOBAL_RULES)) {
      if (rule.none) continue
      const plan = planRevalidation(glob(slug), {}, null, lookups)
      expect(plan.paths.length, slug).toBeGreaterThan(0)
      expect(plan.tags, slug).toContain(`global_${slug}`)
    }
  })
})

describe('what each change reaches', () => {
  it('a stat, the site settings and the navigation revalidate every page', () => {
    for (const slug of ['stats', 'site-settings', 'navigation']) {
      expect(planRevalidation(glob(slug), {}, {}).paths).toContainEqual({
        path: '/',
        type: 'layout',
      })
    }
  })

  it('a project reaches the list, its page, its businesses and (when featured) Home', () => {
    const plan = planRevalidation(
      col('projects'),
      { slug: 'solar-for-hmc', businesses: [1, 3], featuredOnHome: true },
      { slug: 'solar-for-hmc', businesses: [1, 3], featuredOnHome: true },
      lookups,
    )
    expect(paths(plan)).toEqual(
      expect.arrayContaining([
        '/projects',
        '/projects/solar-for-hmc',
        '/',
        '/businesses/energy',
        '/businesses/mep',
      ]),
    )
    expect(plan.tags).toEqual(
      expect.arrayContaining(['collection_projects', 'projects_solar-for-hmc', 'sitemap']),
    )
  })

  it('a project that is not featured does not touch Home', () => {
    const plan = planRevalidation(
      col('projects'),
      { slug: 'a', businesses: [2] },
      { slug: 'a', businesses: [2] },
      lookups,
    )
    expect(paths(plan)).not.toContain('/')
  })

  it('un-featuring a project still refreshes Home', () => {
    const plan = planRevalidation(
      col('projects'),
      { slug: 'a', businesses: [2], featuredOnHome: false },
      { slug: 'a', businesses: [2], featuredOnHome: true },
      lookups,
    )
    expect(paths(plan)).toContain('/')
  })

  it('renaming a project refreshes the old path as well as the new one', () => {
    const plan = planRevalidation(
      col('projects'),
      { slug: 'new-name' },
      { slug: 'old-name' },
      lookups,
    )
    expect(paths(plan)).toEqual(
      expect.arrayContaining(['/projects/new-name', '/projects/old-name']),
    )
    expect(plan.tags).toEqual(expect.arrayContaining(['projects_new-name', 'projects_old-name']))
  })

  it('moving a project between businesses refreshes both the old and the new business page', () => {
    const plan = planRevalidation(
      col('projects'),
      { slug: 'a', businesses: [2] },
      { slug: 'a', businesses: [1] },
      lookups,
    )
    expect(paths(plan)).toEqual(expect.arrayContaining(['/businesses/om', '/businesses/energy']))
  })

  it('a project edit asks for the slugs of its businesses', () => {
    expect(
      dependenciesFor(col('projects'), { businesses: [1, { id: 2 }] }, { businesses: [3] })
        .businessIds,
    ).toEqual([1, 2, 3])
  })

  it('a document refreshes the Projects list and its project page', () => {
    const plan = planRevalidation(col('documents'), { project: 10 }, { project: 11 }, lookups)
    expect(paths(plan)).toEqual(
      expect.arrayContaining(['/projects', '/projects/solar-for-hmc', '/projects/other-project']),
    )
  })

  it('a business refreshes its page, the old page after a rename, the lists and every other business page', () => {
    const plan = planRevalidation(col('businesses'), { slug: 'energy' }, { slug: 'power' }, lookups)
    expect(plan.paths).toEqual(
      expect.arrayContaining([
        { path: '/businesses/energy' },
        { path: '/businesses/power' },
        { path: '/' },
        { path: '/about' },
        { path: '/businesses/[slug]', type: 'page' },
      ]),
    )
  })

  it('a case study refreshes the Projects page and its own page, old and new', () => {
    const plan = planRevalidation(col('case-studies'), { slug: 'b' }, { slug: 'a' }, lookups)
    expect(paths(plan)).toEqual(
      expect.arrayContaining(['/projects', '/case-studies/a', '/case-studies/b']),
    )
  })

  it('a case study also refreshes its neighbours and the project it is about', () => {
    const doc = { slug: 'b', relatedProject: 7 }
    expect(dependenciesFor(col('case-studies'), doc, { slug: 'b' }).projectIds).toEqual([7])
    const plan = planRevalidation(
      col('case-studies'),
      doc,
      { slug: 'b' },
      {
        businessSlugs: {},
        projectSlugs: { '7': 'solar-for-hmc' },
      },
    )
    expect(paths(plan)).toEqual(
      expect.arrayContaining([
        '/case-studies/[slug]',
        '/projects/[slug]',
        '/projects/solar-for-hmc',
      ]),
    )
    expect(plan.tags).toContain('sitemap')
  })

  it('a project change refreshes every project and case page (related lists)', () => {
    const plan = planRevalidation(col('projects'), { slug: 'p' }, { slug: 'p' }, lookups)
    expect(paths(plan)).toEqual(
      expect.arrayContaining(['/projects/[slug]', '/case-studies/[slug]']),
    )
  })

  it('hotel and poultry content reaches only its own page', () => {
    for (const slug of [
      'rooms',
      'facilities',
      'reviews',
      'packages',
      'kalam-places',
      'kalam-distances',
    ]) {
      expect(paths(planRevalidation(col(slug), {}, {})), slug).toEqual(['/businesses/hospitality'])
    }
    for (const slug of ['farms', 'cycle-steps', 'environment-items', 'biosecurity-zones']) {
      expect(paths(planRevalidation(col(slug), {}, {})), slug).toContain('/businesses/poultry')
    }
  })

  it('the solar estimator reaches only the Energy page, and each page global its own page', () => {
    expect(paths(planRevalidation(glob('solar-estimator'), {}, {}))).toEqual(['/businesses/energy'])
    expect(paths(planRevalidation(glob('contact-page'), {}, {}))).toEqual(['/contact'])
    expect(paths(planRevalidation(glob('about'), {}, {}))).toEqual(['/about', '/'])
  })

  it('private and unmapped things revalidate nothing', () => {
    expect(planRevalidation(col('enquiries'), {}, {})).toEqual({ paths: [], tags: [] })
    expect(planRevalidation(col('users'), {}, {})).toEqual({ paths: [], tags: [] })
    expect(planRevalidation(col('nonexistent'), {}, {})).toEqual({ paths: [], tags: [] })
  })

  it('never lists the same path twice', () => {
    const plan = planRevalidation(
      col('projects'),
      { slug: 'a', businesses: [1, 1], featuredOnHome: true },
      { slug: 'a', businesses: [1], featuredOnHome: true },
      lookups,
    )
    expect(new Set(paths(plan)).size).toBe(paths(plan).length)
  })
})

describe('revalidateFor and the hooks', () => {
  beforeEach(() => {
    cache.revalidatePath.mockReset()
    cache.revalidateTag.mockReset()
  })

  const req = (extra: Record<string, unknown> = {}) =>
    ({
      context: {},
      query: {},
      payload: {
        logger: { warn: vi.fn() },
        find: vi.fn().mockImplementation(async ({ collection }: { collection: string }) => ({
          docs:
            collection === 'businesses'
              ? [{ id: 1, slug: 'energy' }]
              : [{ id: 10, slug: 'solar-for-hmc' }],
        })),
      },
      ...extra,
    }) as never

  it('calls Next with each path and tag, resolving business slugs from the database', async () => {
    await revalidateFor(
      col('projects'),
      { slug: 'p', businesses: [1] },
      { slug: 'p', businesses: [1] },
      req(),
    )
    const called = cache.revalidatePath.mock.calls.map((c) => c[0])
    expect(called).toEqual(
      expect.arrayContaining(['/projects', '/projects/p', '/businesses/energy']),
    )
    expect(cache.revalidateTag).toHaveBeenCalledWith('collection_projects', 'max')
  })

  it('passes the layout type for site-wide changes', async () => {
    await revalidateFor(glob('stats'), {}, {}, req())
    expect(cache.revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('does not fail the save when Next is unavailable (scripts, tests)', async () => {
    cache.revalidatePath.mockImplementation(() => {
      throw new Error('Invariant: static generation store missing in revalidatePath')
    })
    await expect(revalidateFor(col('projects'), { slug: 'p' }, {}, req())).resolves.toBeDefined()
  })

  it('skips drafts of unpublished documents and autosaves', async () => {
    const hook = revalidateCollectionAfterChange('projects', { hasDrafts: true })
    const run = (doc: object, previousDoc: object, request = req()) =>
      hook({
        doc,
        previousDoc,
        req: request,
        collection: {},
        context: {},
        operation: 'update',
      } as never)

    await run({ slug: 'p', _status: 'draft' }, { slug: 'p', _status: 'draft' })
    expect(cache.revalidatePath).not.toHaveBeenCalled()

    await run(
      { slug: 'p', _status: 'published' },
      { slug: 'p', _status: 'published' },
      req({ query: { autosave: 'true' } }),
    )
    expect(cache.revalidatePath).not.toHaveBeenCalled()

    await run({ slug: 'p', _status: 'published' }, { slug: 'p', _status: 'draft' })
    expect(cache.revalidatePath).toHaveBeenCalledWith('/projects/p', undefined)
  })

  it('refreshes the page when a published document is unpublished', async () => {
    const hook = revalidateCollectionAfterChange('projects', { hasDrafts: true })
    await hook({
      doc: { slug: 'p', _status: 'draft' },
      previousDoc: { slug: 'p', _status: 'published' },
      req: req(),
      collection: {},
      context: {},
      operation: 'update',
    } as never)
    expect(cache.revalidatePath).toHaveBeenCalledWith('/projects/p', undefined)
  })

  it('honours disableRevalidate', async () => {
    const hook = revalidateCollectionAfterChange('projects', { hasDrafts: false })
    await hook({
      doc: { slug: 'p' },
      previousDoc: {},
      req: req({ context: { disableRevalidate: true } }),
      collection: {},
      context: {},
      operation: 'update',
    } as never)
    expect(cache.revalidatePath).not.toHaveBeenCalled()
  })

  it('refreshes the page after a delete', async () => {
    await revalidateCollectionAfterDelete('projects')({
      doc: { slug: 'gone', businesses: [] },
      id: 1,
      req: req(),
      collection: {},
      context: {},
    } as never)
    expect(cache.revalidatePath).toHaveBeenCalledWith('/projects/gone', undefined)
  })

  it('refreshes a global after a change', async () => {
    await revalidateGlobalAfterChange('contact-page', { hasDrafts: true })({
      doc: { _status: 'published' },
      previousDoc: {},
      req: req(),
      global: {},
      context: {},
    } as never)
    expect(cache.revalidatePath).toHaveBeenCalledWith('/contact', undefined)
    expect(cache.revalidateTag).toHaveBeenCalledWith('global_contact-page', 'max')
  })

  it('is attached to every wrapped collection and global', async () => {
    const built = await config
    const missing = [
      ...built.collections
        .filter((c) => c.custom?.commonHooks && (c.hooks?.afterChange?.length ?? 0) === 0)
        .map((c) => c.slug),
      ...built.globals
        .filter((g) => g.custom?.commonHooks && (g.hooks?.afterChange?.length ?? 0) === 0)
        .map((g) => g.slug),
    ]
    expect(missing).toEqual([])
  })
})
