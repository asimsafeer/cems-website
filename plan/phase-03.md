# Phase 3: Content and media migration

**Goal:** every approved piece of content and every usable asset from the prototype lives in Payload, cleaned, validated and rights-checked, with a repeatable script and a verification report. No page work.

**Prerequisites:** Phase 2. Read `appendix-data-inventory.md` in full and `README.md` §4 (decisions log) and §5.

## Tasks

1. **Extractor.** `scripts/extract-prototype.ts` parses each `site/*.html` and extracts the inline JS data blocks (`SLIDES`, `BIZ`, `FEAT`, `REC`, `RF`, `SDGS`, `LOGOS`, `WORDMARKS`, `MS`, `LOC`, `PROV`, `IMP`, `SDG`, `VAL`, the mission array, `DIR`, `CEO`, `UNITS`, each business `D`, `ROOMS`, `FAC`, `DIFF`, `EXP`, `KAL`, `DIST`, `PKG`, `REV`, `ZONES`, `ENV`, `FARMS`, `CYC`, `KW`, `P`, `MEP`, `CASES`, `DOCS`, contact `BIZ`/`WHY`/`SOCIAL`, FAQ HTML) by evaluating them in a sandbox (`node:vm`, no network, no fs) or with an AST parser, and writes normalised JSON to `scripts/out/*.json`. Hardcoded HTML copy (hero text, section headings and leads, CTA bands, "who we are" paragraphs, flagship headline blocks, Hospitality story, Poultry approach, estimator copy, footer) is extracted with a documented selector list into `scripts/out/copy.json`. Output is committed so reviews can diff it.
2. **Transform.** `scripts/migrate-content.ts` maps tuples to named fields (use `docs/schema-map.md` from Phase 2), resolves relationships by stable keys (never by title), dedupes, and writes through the Payload Local API in dependency order (media, issuers, sdgs, districts, clients, businesses, people, units, locations, milestones, projects, documents, case studies, recognitions, hotel, poultry, FAQs, globals). It is idempotent (upsert by slug/key) and supports `--dry-run`, `--only <collection>` and `--draft` (imports as drafts so editors can review before publishing).
3. **Content decisions applied** (record each in README §4):
   - D7 one headcount source in `stats`; D8 one values list; D9 optional year and client; D10 duplicate hydropower projects merged with two business tags; D11 the "100+ MEP" statistic is a `stats` entry awaiting CEMS confirmation (import with a `needsConfirmation` flag and show a dashboard warning until cleared).
   - Normalise spelling: Mataltan/Matiltan, Mastuj/Mastij, "Hydropower Plant", "Qilla Saifullah" etc. List every change in `docs/content-changes.md` for client approval.
   - Province and region keys unified (the prototype uses `om` for both O&M and Oman).
   - Fix data defects: the third project region for "Saif Star Tower" (`multi`) to a real place once known; "Hospital in Turbat" title flagged for CEMS.
4. **Districts.** Import the 144 entries of `pakistan-districts.json` into `districts` (id, cleaned name, province, centroid, path). Validate each path parses (only `M m L l z` commands) and each `LOC` and `sites` district id resolves; abroad entries (`abroad-sa`, `abroad-om`) are modelled as locations without a district.
5. **Image pipeline.** `scripts/optimise-images.ts` (sharp): for every file in `site/assets`, output max width 1600 px, AVIF and WebP plus a JPEG fallback only if needed, strip metadata (EXIF GPS), quality targets (photos 75 to 80), keep PNG logos as PNG or SVG-trace if possible. Compute true width and height and store on the media record (the prototype's declared sizes were wrong in many places). Deduplicate identical images (`florid-day.jpg` exists twice, `cems-energy-dark.png` exists twice, `ng-shed-roof`, `ck-solar` reused). Budget: Hospitality assets under 3 MB total transferred on first view; no single image over 300 KB after optimisation unless it is the hero.
6. **Media records.** Every image gets alt text (reuse the prototype's alt strings; write new alt for the 3 hero slides and any `alt=""` informative images; decorative images are explicitly flagged), credit text, `rights` status, and the focal point where the crop matters (the prototype's `object-position` values for owned-site photos). Rights: mark as `needs-clearing` the web-sourced images (Mataltan "via Facebook", IKD, FC Hospital "Radio Pakistan", Haval "Business Recorder", BRT escalators "SkyscraperCity", BRT station night "Pinterest", Saif Star Tower rendering); KKIA (US Air Force public domain via Wikimedia) as `public-domain` with attribution. Output a report `docs/media-rights.md`.
7. **Redaction gate for PDFs.** The 11 work orders and certificates are scanned images with no text layer. At least two still show an agreement number, staff names, signatures and a Gmail address, and one shows an old CEMS address. Steps:
   - Do not upload any PDF automatically. The script imports `documents` metadata only, with `redactionChecked = false` and no file.
   - Review each PDF page by page against the checklist in `docs/redaction-checklist.md` (contract value, PO/contract/frame-agreement numbers, personal names and signatures not needed for authenticity, personal emails and phone numbers, bank details, old addresses).
   - Produce redacted copies (flatten, burn-in black boxes, remove metadata, re-OCR optionally so text is searchable and accessible; keep the file under 1 MB) and attach them in the admin; a reviewer ticks `redactionChecked` and their name is stored.
   - The `UNHCR 2025-00x` task order numbers appear in titles and filenames: decide with CEMS whether these count as PO numbers (they are contract reference numbers). Until decided, titles use "UNHCR task order" without the number and filenames are neutral (`unhcr-task-order-shangla.pdf`).
8. **People.** Import people from `UNITS`/`DIR`/`CEO` and business teams; merge duplicates (Umaima Iftikhar and Fatima Mustafa appear in two units; head names appear in `units` and business pages). Flag single-name entries ("Abid", "Sohail", "Obaid", "Dr Inam") and "Saad Ashad" for confirmation with CEMS. `consentToPublish` defaults to false for private individuals (reviewers); staff entries need confirmation.
9. **Redirect list.** Create `redirects` for the 10 old pages: `/index.html` to `/`, `/about.html` to `/about`, `/team.html` to `/team`, `/energy.html` to `/businesses/energy`, `/mep.html`, `/om.html`, `/hospitality.html`, `/poultry.html`, `/projects.html` to `/projects`, `/contact.html` to `/contact`, and anchors (`contact.html#enquiry` to `/contact#enquiry`).
10. **Verification report.** `pnpm migrate:verify` compares prototype counts with Payload and prints a table; fails on any mismatch. Expected counts: 75 projects (22 direct + 53 MEP, minus merged duplicates, with the dedupe count reported), 13 flagships, 11 documents (metadata), 5 case studies, 9 recognitions, 3 issuers, 20 logos, 9 wordmark clients, 10 SDGs on Home and 10 on About with contributions, 144 districts, 25 outreach locations, 28 Energy sites, 19 MEP sites, 33 stations, 7 milestones plus business journeys (Energy 8, MEP 6, O&M 6), 8 units, ~25 people, 4 rooms with all photos, 9 facilities, 6 differentiators, 3 experiences, 8 Kalam places, 8 distances, 4 packages, 4 reviews, 2 farms, 4 zones, 6 environment items, 5 cycle steps, 6 FAQs, 5 businesses with all sections.

## Files touched
`scripts/*`, `docs/schema-map.md`, `docs/content-changes.md`, `docs/media-rights.md`, `docs/redaction-checklist.md`, Payload data (a draft import first, then published).

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies where relevant, plus:

- [ ] `pnpm migrate:content --dry-run` and `pnpm migrate:content` run end to end on an empty database, twice in a row with identical results (idempotent), and `pnpm migrate:verify` reports zero mismatches.
- [ ] 100% of records from the prototype arrays exist, or each omission is listed in `docs/content-changes.md` with a reason and approval status. Spot-check 20 random records against the prototype by hand.
- [ ] Every image: alt text present (or explicit decorative flag), true width/height stored, max 1600 px, AVIF/WebP generated, no EXIF GPS; duplicates removed; total optimised size reported and under the budgets above.
- [ ] No image marked `needs-clearing` is referenced by published content; the dashboard lists each pending item and the replacement owner.
- [ ] No PDF is attached to a `documents` record unless a named reviewer ticked `redactionChecked`; content-rule validators found no contract values, PO numbers, JV/partner names on BRT entries, personal emails or "74M" in any imported text (run the same checks over the whole imported dataset and print the result).
- [ ] No Energy business field contains any BRT text; the nav subtitle for O&M is the neutral wording.
- [ ] All relationships resolve (no orphan project/document/person/location); a script walks every relationship and reports zero broken links.
- [ ] Spelling and naming normalisation list approved by CEMS or marked pending in README §4 (nothing silently changed).
- [ ] Redirect table covers all 10 old URLs and anchors; a test requests each and asserts a 301 to the right destination (once routes exist in later phases, re-run).
- [ ] The extractor and migration scripts have unit tests for tuple to field mapping on at least one example per collection.

## Verification
`pnpm extract:prototype && pnpm migrate:content --dry-run && pnpm migrate:content --draft && pnpm migrate:verify`, then an editor spot-check in the admin of every collection.

## Out of scope
Rendering any page; replacing web-sourced photos (tracked, not blocking), obtaining client consents (tracked in README §5).
