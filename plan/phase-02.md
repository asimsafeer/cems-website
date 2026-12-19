# Phase 2: CMS data model

**Goal:** the complete Payload content model, roles and access rules, editor experience (drafts, live preview, revalidation), so Phases 3 to 8 only fill and render it.

**Prerequisites:** Phases 0 and 1. Read `appendix-data-inventory.md` section C and every per-page section (D to K) for field detail.

## Tasks

1. **Users and roles.** `users` collection with `roles` (`admin`, `editor`). Admin: everything. Editor: create/update content, publish, upload media; cannot manage users, globals marked admin-only, redirects or enquiries' deletion. Lockout: `maxLoginAttempts: 5`, `lockTime` 10 minutes. Strong password rule; first-user creation disabled after setup in production.
2. **Collections** (names and fields in appendix C; every field gets a label, description and sensible validation):
   `media`, `businesses`, `projects`, `case-studies`, `documents`, `people`, `units`, `milestones`, `recognitions`, `issuers`, `clients`, `districts`, `locations`, `sdgs`, `rooms`, `facilities`, `differentiators`, `experiences`, `packages`, `reviews`, `kalam-places`, `kalam-distances`, `farms`, `biosecurity-zones`, `environment-items`, `cycle-steps`, `faqs`, `jobs`, `enquiries`, `applications`, `redirects`.
3. **Globals:** `site-settings`, `navigation`, `stats` (single source for repeated figures), `solar-estimator` (yield, panel kW, area, CO2, tree factor, presets, covers, note text), plus page globals `home`, `about`, `team-page`, `contact-page`, `projects-page`, `careers-page`, `privacy-page` for hero copy, section eyebrows/headings/leads, CTA bands and SEO.
4. **Business template fields.** Model the shared `D` shape (appendix E) as groups/arrays on `businesses`: hero figures, intro, body, partners (relationship to `clients` or free text), serve cards, services (with icon select, proof figure, delivers, examples), steps, flagship headline block + bar rows + unit/decimals, flagship project relationships, media block (`own` carousel or `gallery`), map sites (relationship to `locations`), journey (relationship to `milestones` filtered by business), impact figures, SDG contributions (relationship to `sdgs` + text), team (relationship to `people`), section copy fields, CTA, estimator toggle (Energy only), O&M extras (contracts, story by year, Gantt rows with real dates, stations with depot flag, route facts). Use block-style conditional fields so an editor only sees fields relevant to the business template.
5. **Icons.** An icon registry (select field backed by a TypeScript map of SVG components): the 9 O&M, 10 Energy and 9 MEP service icons, the 5 value icons, the 6 poultry environment icons, the 16 hospitality icons, social icons. Editors choose by name.
6. **Validation and integrity rules** (hooks and field validators):
   - `projects`: slug unique; `year` optional but if present 2015 to current year + 1; business tags at least one; flagship projects must have a figure or summary.
   - `documents`: cannot be published unless `redactionChecked` is true and a user is recorded; the file must be a PDF under 10 MB; project relationship required.
   - `media`: alt required (unless `decorative`); `rights` select (own, licensed, public-domain, **needs-clearing**); images with `needs-clearing` cannot be used on a published public document (a `beforeChange` hook on the referencing collections rejects publishing).
   - `people`: `consentToPublish` required for anyone with a photo or personal quote; reviews require `consentGiven`.
   - Content rules lint as field validators on text fields in `businesses`, `projects`, `case-studies`, `stats`: reject contract-value patterns (currency amounts with PKR, Rs, USD, `$`, million, crore), PO/contract-number patterns, `@gmail.com`-style personal emails, "74M", and any BRT mention on the Energy business. Provide an override only for admins with an audit note.
   - `locations`: every district id must exist in `districts`.
   - `stats`: numeric value separate from display string; each has a `source` note.
7. **Access control.** Public read only for published documents (`_status: published`); `enquiries` and `applications` readable only by admin and a `viewer` capability; create via server only (`overrideAccess` in the action, `create: () => false` publicly). Field-level access for private notes. Test every collection with anonymous, editor, admin.
8. **Drafts, versions, scheduling.** Drafts with autosave on `businesses`, `projects`, `case-studies`, page globals; `maxPerDoc: 25`. Scheduled publish uses the jobs queue (daily cron on Vercel Pro can be raised to hourly: set the schedule in `vercel.json` accordingly and document it).
9. **Live preview.** Configure live preview breakpoints and the preview URL for every previewable document and global (`/next/preview?path=...&previewSecret=...`, secret checked, `draftMode` enabled, safe-redirect check). Preview of drafts must work for businesses, projects, case studies, and page globals.
10. **Revalidation.** `afterChange`/`afterDelete` hooks call `revalidatePath` and `revalidateTag` for every page that renders the changed document, including list pages, the home page (when a featured item changes), the footer and navigation (when settings change), sitemap tags, and the old path when a slug changes or a document is unpublished. A shared helper `revalidateFor(collection, doc, previousDoc)` with a dependency map; tests cover each collection.
11. **Admin UX for non-technical editors.** Group collections in the sidebar ("Pages", "Businesses", "Projects and documents", "People", "Hotel", "Poultry", "Enquiries", "Settings"), clear labels, descriptions with examples, default sort, list columns, search fields, conditional fields, and a prominent banner on the `documents` upload field: "Only upload redacted PDFs. No contract values, PO numbers or personal contact details." Add a custom dashboard widget listing unredacted documents and `needs-clearing` images.
12. **Types and import map.** Run `payload generate:types` and `generate:importmap`, commit both; CI fails if they are out of date.
13. **Migrations.** One committed migration per schema change; CI runs them on an empty database and checks `migrate:status` is clean.
14. **Seed for tests only.** A `pnpm seed:test` script that creates minimal fixtures (0, 1, many, long-text variants) used by Playwright. It must refuse to run when `NODE_ENV=production` or when the DB URL matches the production host.

## Files touched
`src/collections/*`, `src/globals/*`, `src/fields/*` (shared field factories: SEO, figure, icon, media, link), `src/access/*`, `src/hooks/*` (revalidate, contentRules), `payload.config.ts`, `migrations/*`, `src/payload-types.ts`.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] Every array and tuple in appendix sections D to K maps to a named field; a mapping table `docs/schema-map.md` lists each prototype array, its collection and field names, and any field intentionally dropped (with the reason).
- [ ] Anonymous API requests cannot read drafts, `enquiries`, `applications`, or `users`; an automated test hits every collection's REST and GraphQL endpoints as anonymous, editor and admin and asserts the expected status.
- [ ] An editor can create, edit, preview, publish and unpublish a project, a case study and a business section without a developer and without seeing irrelevant fields (manual walkthrough recorded in `docs/editor-walkthrough.md`).
- [ ] Publishing or editing any document updates the correct public pages within seconds (test: edit a stat, reload the pages that use it, see the new value; edit a project title, see it on home, projects and detail pages).
- [ ] Content-rule validators reject: "PKR 12 million", "PO-2025-441", "name@gmail.com", "74M passengers", and a BRT mention on the Energy business. They accept "300M+ journeys through the end of 2024".
- [ ] A document with `redactionChecked = false` cannot be published; an image marked `needs-clearing` cannot go live.
- [ ] Live preview shows unsaved edits for each previewable type.
- [ ] `payload generate:types` and import map are clean in CI; `migrate:status` shows no pending migrations on a fresh database.
- [ ] Dropping to 0 items or deleting a related document does not break admin list views or leave dangling relationships (relationship fields handle deleted targets).
- [ ] Admin works on a 1280 px laptop and a tablet without horizontal scrolling.

## Verification
`pnpm test:int` (access matrix, validators, revalidation map), `pnpm payload migrate:fresh` on a scratch DB, then an editor walkthrough on a preview deploy.

## Out of scope
Importing real content (Phase 3) and rendering pages (Phases 4 to 8).
