# Projects, case studies and documents (Phase 7)

`/projects`, `/projects/[slug]` and `/case-studies/[slug]`, built from the `projects`, `case-studies`, `documents`, `clients` collections, the `projects-page` global and the `stats` global.

## How the Projects page works

- **`/projects` is a static page.** The server renders the default state (Featured order, first 12 cards). In the browser, `useProjectState` reads `?q=&biz=&sector=&region=&year=&doc=&sort=&view=&show=` from the address and the explorer filters in memory. A shared filtered link therefore shows the default list for an instant, then the filtered one. Without JavaScript the first 12 projects show, the controls are hidden and a note says so.
- **The address bar is the only store.** Controls write it with `history.replaceState(null, …)` (Next.js syncs `useSearchParams` only when the first argument is `null`: passing the current history state silently breaks it). The explorer, the year chart and the region bars read the same address, so they always agree. Any change resets `show` to 12; sort and view keep it.
- **Links where possible.** The portfolio business links, "See all {business} projects" and the project page's filter links are plain links (`/projects?biz=…#explore`): they work without JS.
- **Invalid values are ignored** (`year=abc`, `sort=zzz`, `biz=nope`, `show=-5`), never an error. Values are checked against what exists in the data.

| Parameter | Meaning |
| --- | --- |
| `q` | Search words (100 characters). Every word must match somewhere; accents and case do not matter; regex characters are plain text. |
| `biz`, `sector`, `region` | Comma lists. OR inside a group, AND between groups. |
| `year` | One start year (set by the chart). Projects with no year never match it. |
| `doc=1` | Only projects with a published, redaction-checked document. |
| `sort` | `featured` (default), `newest`, `oldest`, `az`. No-year projects are always last in the two year sorts. |
| `view` | `cards` (default) or `list`. |
| `show` | How many results are showing (12, 24, …). Focus moves to the first new item. |

## Rules chosen

- **Facet counts are dynamic:** an option's count is the number of projects matching the search and every *other* group (a group never narrows its own counts). Options with 0 are disabled unless selected.
- **A project with two business tags is one project.** Totals count it once. The business facet and the legend beside the logos count it under each tag (the panel says how many are shared). The stacked bar and the growth chart draw it once, under its first tag in business order, so segments sum to the total.
- **Search text** is built on the server (`buildSearchText`): title, client, place, sector, scope words, business names, sites, region names, year label or year.
- **Growth chart:** years run from the first to the last project year in the data, empty years included. Bars are buttons; each has a plain-text description ("2022: 4 projects. Energy 2, MEP 2"). The labels switch from four to two digits with a CSS container query. The note under it uses `{missing}` and `{total}`. The heading can use `{YearsWord}` and `{countriesWord}`.
- **Documents:** only published AND `redactionChecked` AND with a file. The download link goes to `/documents/[id]/download`, which checks the record on every request and streams the file as an attachment (a direct link to the storage domain would ignore `download`). With no document the section, its sub-nav link, the "With a work order" filter and the closing "Browse work orders" button all disappear. **All 11 real documents are drafts until a named reviewer redacts them, so none of this shows on the live site yet.**
- **Case stories:** five tabs (arrows, Home, End) with a link to the story page; the story page shows Challenge / What we did / Result, numbers, previous and next story. The UNHCR picture is drawn from `case-studies.tiles` (Health 16 + Education 76 = 92 squares). "See all projects" uses `case-studies.projectFilter` (Hospitality + Poultry for the hotel and farms story).
- Fields an editor left empty are omitted: no dashes, no empty labels. A project with only a title, business and sector still has a complete page.

## Where things come from

| Part | Source |
| --- | --- |
| Hero heading, intro, buttons, figures | `projects-page` (`figures` point at `stats` by key) |
| "Projects and programmes" total, business bars, segments | counted from the projects |
| Panel heading and notes | `projects-page.portfolio` |
| Clients marquee | `clients` with the banner switched on (hidden when none) |
| Section headings | `projects-page` sections |
| Recognition and closing bands | `projects-page.recognition` (to `/#recognition`) and `.cta` (to `/contact#enquiry`) |

Code: loaders `src/lib/pages/projects.ts`; pure rules `src/lib/project-filters.ts`, `project-url.ts`, `project-growth.ts`, `project-search.ts`, `facility-tiles.ts`, `case-checks.ts`; components `src/components/projects/`; styles `src/styles/projects.css`; routes under `src/app/(frontend)/(site)/{projects,case-studies}` and `src/app/(frontend)/documents/[id]/download`.

## Schema additions (migration `phase7_projects`)

`case-studies.projectFilter`, `case-studies.tiles`, and on `projects-page`: `portfolio` (eyebrow, total label, note), `documents.browseLabel`, `growth.regionsHeading`, `recognition.button`. The importer fills them: run `payload migrate` and `pnpm migrate:content` on any imported database (done on local `cems_dev`, `cems_final`, `cems_e2e`; **not** on Neon).

## Admin

The dashboard widget "Needs attention" has a new block "Projects to complete": how many projects lack a year or a client and the first 25. It does not count as "something is waiting" (both fields are optional, decision D9).

## Checks

- `pnpm test:int`: `project-filters`, `project-url`, `project-growth`, `projects.components`, `case-checks`, `revalidation` (AND/OR, null years, no client, shared plants once, sort keeps every project, search fields and regex characters, URL round trip and malformed values, 0/1/12/13/many results, empty chart).
- `tests/e2e/projects.e2e.spec.ts` (needs `pnpm seed:pages`): five widths without errors or overflow on the three templates, URL restore and back, search, filters, four sorts, list view and column dropping, show more in both views with focus, documents and downloads (with and without JS), case tabs by keyboard, chart and region bars, minimum-field project, no-JS list, axe light and dark, and a 4x CPU run with no layout shift and no long task.
- `pnpm check:projects` against a database with real content: every project and story has what its page needs, content rules hold (BRT work names only TransPeshawar, no partner), and the case numbers match the data: 599 MW = 440 + 110 + 37 + 11.8 (the four Energy plants), 4 and 8 plants, 92 = 16 + 76, 768,000 = 128,000 x 6. Numbers an editor typed (17 hospitals, 33 rooms and huts, 193 kW, 5.2 MW) are listed as "editor" and only compared with the matching figure.
- `pnpm check:content` now scans the Projects code and bans `href="#top"` and `href="#footer"`.

## Measured (2026-12-18, local production build on the imported content, Lighthouse 13.8, mobile, three runs)

| Page | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| /projects | 98 to 99 | 97 | 100 | 100 | 1.25 to 1.35 s | 0.003 to 0.005 | 120 to 160 ms |
| a project | 99 to 100 | 96 | 100 | 100 | 1.1 s | 0 | 80 to 95 ms |
| a story | 100 | 97 | 100 | 100 | 1.13 s | 0 | 65 to 80 ms |

The only accessibility finding is the footer's small touch targets (shared shell, every page). The small CLS on /projects comes from the hero figures counting up (the shared Counter, as on Home), not from the explorer: the explorer swap and every filter, sort and "show more" measure 0. Keyboard traversal (Tab only, 1280 and 360 px): about 90 stops, none hidden, every stop has a visible focus ring.

## Needs a person

- VoiceOver pass on the explorer, case tabs and chart; sign-off of the visual differences from the prototype (a page instead of the drawer, facet counts, caveat wording).
- Redacted PDFs and a named reviewer for each (Documents stay hidden until then).
- `/contact#enquiry` is a Phase 8 target (it 404s until then; `/contact` stays in the crawler's skip list).
- Neon preview and production: `payload migrate` and `pnpm migrate:content` for the new fields (merging runs the migration on production).
- CEMS: "Hospital in Turbat" title, Saif Star Tower place, years and clients for about 40 MEP projects (listed in the dashboard), the number of rooms and huts (33), confirmation of the MEP total (100+ against 53 listed, D11).
