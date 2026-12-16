# Revalidation: how an edit reaches the public site

Pages are cached. When an editor publishes, edits a published item, unpublishes or deletes something, the CMS tells Next.js which pages and cache tags to refresh. This is automatic for every collection and global.

- The map of "what depends on what" is `src/lib/revalidationMap.ts`. It is pure code with a test per collection.
- `src/hooks/revalidate.ts` runs it after every change and delete and calls `revalidatePath` and `revalidateTag`.
- `withCollectionHooks` and `withGlobalHooks` (`src/hooks/withCommonHooks.ts`) attach the hooks to every Phase 2 collection and global. A test fails if one is missed, or if a collection is neither mapped nor listed as having no public output (with a reason).

## What triggers it

| Event | Revalidates |
| --- | --- |
| Publish | The pages in the map, for the new slug |
| Edit of a published document | The same |
| Rename (slug change) | The new page **and the old one** |
| Unpublish (published to draft) | The page, so it disappears |
| Delete | The page |
| Autosave of a draft | Nothing (nothing public changed) |
| Edit of a draft that was never published | Nothing |

Set `context: { disableRevalidate: true }` on a Local API call (imports, scripts) to skip it.

## Examples

- Edit a **stat**: every page (layout revalidation), because a figure can appear anywhere.
- Edit a **project title**: `/projects`, `/projects/<slug>`, each tagged business page, and Home when it is featured (or was).
- Edit **site settings** or **navigation**: every page (header and footer).
- Edit a **hotel review**: `/businesses/hospitality` only.

## Tag contract for the pages (Phases 4 to 8)

Every data read on a public page must carry the matching tags, otherwise a tag revalidation cannot reach it:

| Data | Tag |
| --- | --- |
| A list from a collection | `collection_<slug>`, for example `collection_projects` |
| One document | `<collection>_<docSlug>`, for example `projects_solar-for-hmc` (matches `getCachedDocument`) |
| A global | `global_<slug>`, for example `global_stats` (matches `getCachedGlobal`) |
| Sitemaps | `sitemap` |

Path revalidation covers pages rendered statically; tags cover `unstable_cache` and `fetch` reads. Use both kinds of read-through consistently.

## Known limit

The end-to-end check ("edit a stat, reload, see the new value") needs the pages, which arrive in Phases 4 to 8. Until then the behaviour is proved by the unit tests against the map and the hooks with Next's cache functions replaced by spies.
