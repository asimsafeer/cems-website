import config from '@payload-config'
import { describe, expect, it } from 'vitest'

import { checkPreviewRequest, secretsMatch } from '@/lib/previewAccess'
import {
  COLLECTION_PREVIEW_PATHS,
  collectionPreviewUrl,
  GLOBAL_PREVIEW_PATHS,
  globalPreviewUrl,
  previewUrl,
} from '@/utilities/previewPaths'

const SECRET = 'a-long-preview-secret'
const editor = { roles: ['editor'] }
const ask = (overrides: Partial<Parameters<typeof checkPreviewRequest>[0]> = {}) =>
  checkPreviewRequest({
    path: '/projects/solar',
    previewSecret: SECRET,
    expectedSecret: SECRET,
    user: editor,
    ...overrides,
  })

describe('preview request check', () => {
  it('accepts a staff member with the right secret and a relative path', () => {
    expect(ask()).toEqual({ ok: true, path: '/projects/solar' })
    expect(ask({ user: { roles: ['admin'] } }).ok).toBe(true)
  })

  it('rejects a missing or wrong secret, even for staff', () => {
    expect(ask({ previewSecret: 'nope' })).toMatchObject({ ok: false, status: 403 })
    expect(ask({ previewSecret: null })).toMatchObject({ ok: false, status: 403 })
    expect(ask({ expectedSecret: '' })).toMatchObject({ ok: false, status: 403 })
    expect(ask({ expectedSecret: undefined, previewSecret: '' })).toMatchObject({
      ok: false,
      status: 403,
    })
  })

  it('rejects anonymous visitors and people without a staff role', () => {
    expect(ask({ user: null })).toMatchObject({ ok: false, status: 403 })
    expect(ask({ user: { roles: [] } })).toMatchObject({ ok: false, status: 403 })
    expect(ask({ user: { roles: ['viewer'] } })).toMatchObject({ ok: false, status: 403 })
  })

  it('needs a path', () => {
    expect(ask({ path: null })).toMatchObject({ ok: false, status: 404 })
    expect(ask({ path: '' })).toMatchObject({ ok: false, status: 404 })
  })

  it.each([
    'https://evil.example/steal',
    'http://evil.example',
    '//evil.example',
    '/\\evil.example',
    '\\\\evil.example',
    'javascript:alert(1)',
    'data:text/html,<script>',
    'evil.example/path',
    '/ok\n//evil.example',
    '',
  ])('refuses the unsafe target %j', (path) => {
    const decision = ask({ path })
    expect(decision.ok).toBe(false)
  })

  it('compares secrets in constant time and never matches empties', () => {
    expect(secretsMatch('abc', 'abc')).toBe(true)
    expect(secretsMatch('abc', 'abd')).toBe(false)
    expect(secretsMatch('abc', 'abcd')).toBe(false)
    expect(secretsMatch('', '')).toBe(false)
    expect(secretsMatch(null, 'x')).toBe(false)
  })
})

describe('preview paths', () => {
  it('builds detail-page URLs from the slug, encoded', () => {
    expect(COLLECTION_PREVIEW_PATHS.projects?.({ slug: 'solar-for-hmc' })).toBe(
      '/projects/solar-for-hmc',
    )
    expect(COLLECTION_PREVIEW_PATHS.businesses?.({ slug: 'energy' })).toBe('/businesses/energy')
    expect(COLLECTION_PREVIEW_PATHS['case-studies']?.({ slug: 'brt' })).toBe('/case-studies/brt')
    expect(COLLECTION_PREVIEW_PATHS.projects?.({ slug: 'a b/c' })).toBe('/projects/a%20b%2Fc')
  })
  it('has no preview before a slug exists', () => {
    expect(collectionPreviewUrl('projects', { slug: '' })).toBeNull()
    expect(collectionPreviewUrl('projects', null)).toBeNull()
    expect(collectionPreviewUrl('units', { slug: 'x' })).toBeNull()
  })
  it('wraps the path and secret in the preview route', () => {
    const url = previewUrl('/projects/x', 's3cret-value')
    expect(url).toBe('/next/preview?path=%2Fprojects%2Fx&previewSecret=s3cret-value')
    expect(previewUrl(null)).toBeNull()
  })
  it('maps every page global', () => {
    expect(Object.keys(GLOBAL_PREVIEW_PATHS).sort()).toEqual(
      [
        'about',
        'careers-page',
        'contact-page',
        'home',
        'privacy-page',
        'projects-page',
        'team-page',
      ].sort(),
    )
    expect(globalPreviewUrl('about')).toContain('path=%2Fabout')
    expect(globalPreviewUrl('stats')).toBeNull()
  })
})

describe('preview is configured on every previewable document', () => {
  it('sets preview and live preview on businesses, projects and case studies', async () => {
    const built = await config
    for (const slug of Object.keys(COLLECTION_PREVIEW_PATHS)) {
      const collection = built.collections.find((c) => c.slug === slug)
      expect(collection?.admin?.preview, `${slug} preview`).toBeTypeOf('function')
      expect(collection?.admin?.livePreview?.url, `${slug} live preview`).toBeTypeOf('function')
    }
  })
  it('sets preview and live preview on every page global, and drafts with autosave', async () => {
    const built = await config
    for (const slug of Object.keys(GLOBAL_PREVIEW_PATHS)) {
      const global = built.globals.find((g) => g.slug === slug)
      expect(global?.admin?.preview, `${slug} preview`).toBeTypeOf('function')
      expect(global?.admin?.livePreview?.url, `${slug} live preview`).toBeTypeOf('function')
      expect(global?.versions?.drafts, `${slug} drafts`).toBeTruthy()
    }
  })
  it('has drafts with autosave, 25 versions and scheduled publish on the key content', async () => {
    const built = await config
    for (const slug of ['businesses', 'projects', 'case-studies']) {
      const collection = built.collections.find((c) => c.slug === slug)
      const versions = collection?.versions
      expect(versions && typeof versions === 'object' ? versions.maxPerDoc : 0, slug).toBe(25)
      const drafts = versions && typeof versions === 'object' ? versions.drafts : false
      expect(
        drafts && typeof drafts === 'object' && Boolean(drafts.autosave),
        `${slug} autosave`,
      ).toBe(true)
      expect(
        drafts && typeof drafts === 'object' && Boolean(drafts.schedulePublish),
        `${slug} schedule`,
      ).toBe(true)
    }
  })
})
