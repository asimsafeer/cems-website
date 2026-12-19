# Phase 7: Projects, case studies, documents

**Goal:** the Projects page with a shareable, URL-driven explorer; project and case-study detail pages; documents; charts. Every project is linkable.

**Prerequisites:** Phases 1 to 5 (Phase 6 not required). Phase 3's documents must have passed the redaction gate for the downloads to show. Read `appendix-data-inventory.md` section K.

## Tasks

1. **Routes:** `/projects`, `/projects/[slug]`, `/case-studies/[slug]`; `generateStaticParams` plus on-demand revalidation. 404 for unknown slugs; drafts only via preview.
2. **Projects page sections:** hero (stats from `stats` with an accurate "projects and programmes" total computed from data, portfolio panel with per-business segments and logo buttons that set the filter and scroll), clients marquee (shared component), case studies, explorer, documents, growth chart + region bars, recognition CTA, final CTA. Fix the prototype's links: "See our recognition" goes to `/#recognition`, "Start a project" goes to `/contact#enquiry`, "Visit {business}" goes to the business page, "See all {business} projects" sets the filter (Poultry included for the hotel-and-farms case).
3. **Explorer** (client component hydrated from server-rendered data; also server-render the first 12 cards for SEO and no-JS):
   - State lives in the URL (`?q=&biz=&sector=&region=&year=&doc=&sort=&view=&show=`), read on load, written with `router.replace` (debounced for search), back/forward restores it, invalid values are ignored safely.
   - Search (debounced 200 ms) across title, client, place, sector, scope, business, sites, regions, year label; case-insensitive; diacritics-insensitive; trims; special regex characters are treated as text.
   - Filters: business (multi), sector (multi, options computed from data with counts), region (multi), year (single), "With a work order". OR within a group, AND across groups. Counts next to each option reflect the current selection of the other groups (or static: pick one and document it).
   - Sort: Featured (flagship first, then newest, projects without year last), Newest, Oldest, A to Z (locale-aware).
   - Views: Cards (3/2/1 columns) and List (table that drops columns at 900 and 560 px; rows are real links). "Show 12 more" in both views, `show` in the URL, focus moves to the first new item. Result count line with active filters; empty state with "Clear all filters"; `aria-live` announces the count once after a change settles.
   - Cards are links with the title as the link text (no headings inside buttons).
4. **Project detail page:** title, business tags, flagship badge, client (if any), place and region, year/year label (if any), sector, scope (rich text), headline figure, sites list, photos (alt, credit), related documents (download buttons with file size and page count), related case study, "Other projects in {sector}" (up to 4, excluding self), links back to the explorer with the project's filters, structured data. Fields that are empty are omitted without leaving gaps or "—" placeholders.
5. **Case-study detail page:** hero image (or the generated SVG tile illustration for the UNHCR case: build `FacilityTiles` from the numbers 16 health + 76 education), meta, intro, three numbers, Challenge / What we did / Result, related project link, next/previous case study. The Projects page shows the five cases as accessible tabs (arrows, roving tabindex) with a "Read the full story" link to the detail page.
6. **Documents section:** list from `documents` with published + `redactionChecked` only; title, project link, issuer and month, type badge, file size, page count; download link sets `download` and works without JS; if no documents are published, the section is hidden and its sub-nav link removed.
7. **Growth chart:** years computed from data (min to max year among projects with a year, not hardcoded 2017 to 2026); stacked by business; each bar is a button with an accessible label listing counts per business; selecting sets `year` in the URL; responsive label format (4-digit or 2-digit) computed with CSS container queries or a resize listener; caveat text computed ("N of M projects have no recorded year and are not shown"); empty years allowed. **Region bars** (multi-select consistent with the filter chips), max computed from data.
8. **Duplicates and data quality UI:** where a project has two business tags (merged hydropower), cards show both tags; the explorer counts it once. Admin dashboard widget (Phase 2) lists projects missing year or client so CEMS can fill them.
9. **Hero statistics** ("100+ MEP", "3 countries", etc.) come from `stats`; remove hardcoded claims.
10. **Performance and rendering:** the project list payload is lean (id, slug, title, client, place, regions, year label, sector, business keys, flagship, figure, doc flag, search text). Detail pages are static with revalidation. Explorer filtering of 75 to 500 projects is instant (memoised, no layout shift).

## Files touched
`src/app/(frontend)/projects/page.tsx`, `.../projects/[slug]/page.tsx`, `.../case-studies/[slug]/page.tsx`, `src/components/projects/*`, `src/lib/project-filters.ts` (pure functions + tests), `src/lib/project-url.ts` (serialise/parse), tests.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] Every published project has a working detail page; `pnpm check:content` crawls all of them; none 404 or empty-shell.
- [ ] URL round trip: every control change updates the URL; opening that URL in a new tab reproduces the same results and control states; back/forward restores; malformed params (`year=abc`, `sort=zzz`, `biz=nope`) fall back to defaults without errors. Unit tests on `project-url` and `project-filters` cover AND/OR logic, empty selections, year `null`, projects with no client, and the three Gabral Kalam/Daral Khwar/Karora duplicates counted once.
- [ ] Search finds by: title, client, place, sector, scope words, site names, business name, region name, year. Typing `(`, `[`, `.*`, `\` does not throw.
- [ ] Sort order verified with a fixture including nulls; no project disappears under any sort.
- [ ] 0 results, 1 result, exactly 12, 13 and all results render correctly in both views; "Show 12 more" never shows a duplicate or skips an item; focus handling verified.
- [ ] 75 projects render with CLS 0 and no long task over 100 ms on filter changes (Performance panel check).
- [ ] No page shows a dash or blank label for a missing year/client/figure (fields are omitted); detail pages with only the minimum fields (title, business, sector) look complete.
- [ ] Documents: only redaction-checked PDFs are listed; file size and page count display; downloads work with JS disabled; a project with 0 documents shows no documents UI; the explorer "With a work order" filter matches the list exactly.
- [ ] Growth chart: bars sum to the number of projects with a year; selecting a bar filters the explorer; chart never divides by zero with an empty dataset; screen reader users get per-year, per-business counts.
- [ ] Case studies: five detail pages exist, tabs on the Projects page are keyboard-complete, all numbers consistent with the project data (599 MW = 440 + 110 + 37 + 11.8; 17 hospitals; 768,000; 193 kW) verified by a script.
- [ ] Content rules on every project and case page (no contract values, PO numbers, personal emails; BRT entries mention only TransPeshawar as client; no JV/partner names on BRT work).
- [ ] Previously dead links are fixed (grep: no `#top`/`#footer` placeholders).
- [ ] Lighthouse mobile 90+ for `/projects`, a project page and a case-study page; LCP under 2.5 s.
- [ ] Playwright covers: filter combos, URL restore, search, sort, view toggle, show more, empty state, document download, tab keyboard use, chart bar select.

## Verification
`pnpm test:int && pnpm test:e2e`, then a manual keyboard-only run through the explorer and a throttled-CPU performance check.

## Out of scope
Careers and forms (Phase 8), SEO pass (Phase 9).
