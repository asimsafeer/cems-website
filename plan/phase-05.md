# Phase 5: Business template (Energy, MEP, O&M)

**Goal:** one CMS-driven business-page template that renders all three pages exactly as approved, plus the Energy solar estimator, the district "where we work" map, and the O&M BRT route map, journey road, story switch and Gantt.

**Prerequisites:** Phases 1 to 4 (the `DistrictMap` from Phase 4 is reused). Read `appendix-data-inventory.md` section E and F.

## Tasks

1. **Route** `/businesses/[slug]` with `generateStaticParams` for energy, mep, om (hospitality and poultry have their own routes in Phase 6 but share the shell and the `businesses` record). Unknown slug returns 404.
2. **Hero**: breadcrumb, mark, h1 with orange second line, lead, two buttons (labels from CMS), four hero figures (counters, comma-safe), and the **service orbit**: planets from the services (radius 37.5%, start at top), needle, caption, "Explore this service" link that selects the service and scrolls to Services. Autoplay 3.2 s with pause, off-screen pause, no live-region announcements, focus and hover point the needle, off under reduced motion.
3. **Sub-nav** with scroll-spy; links built from the sections the business actually has (no empty anchors: Energy has "Solar estimator" and "Our own solar", MEP has "Project gallery", O&M has "Our BRT story" and "Route").
4. **Overview**: intro, body, partner pills (logo or text), "Who we work for" 2x2 cards.
5. **Services**: vertical tabs with roving tabindex, arrows, Home/End; **the first service is selected on load on all three pages** (Energy bug fix); panel with proof figure, "What we deliver", "Where we have done it", link row ("Show on the map" for Energy sets the map filter and scrolls; "See flagship projects"; "See the project gallery" for MEP).
6. **Approach**: 5-step stepper as tabs (arrows, `aria-controls`), progress bar `80*i/(n-1)%` width, earlier steps marked done, panel with "Stage i of n", text, example and bullets; vertical at 800px and below.
7. **Flagship projects**: headline card (eyebrow, h3, lead, four counters, bar chart with `aria-pressed` buttons, unit and decimals from CMS, comma-safe counters) and up to four flagship project cards from `projects` (flagship + this business), each linking to `/projects/[slug]`, with the `details` "Sites and scope". Link "View all CEMS projects" goes to `/projects?biz=<slug>`.
8. **Media block**: Energy "Solar we built and run ourselves" (pill tabs, photo carousel with counter, spec grid, totals computed from the sites: sum of kW and site count), MEP/O&M gallery (tabs, one image, credit badge at 14px minimum, sector and scope card). Images use the focal point from the CMS. Any `needs-clearing` image is blocked from rendering in production (the build prints a warning in preview).
9. **Where we work** (Energy, MEP): reuse `DistrictMap` with type chips (service types for Energy, sectors for MEP), computed stats (districts, provinces, abroad), "Outside Pakistan" list for `abroad-*` entries, province chips, side panel (on MEP it is the absolutely positioned scrolling panel at 801px and above: build with sticky/height constraints so it never overflows), legend, reset button, section heading counts computed ("Energy work in 28 districts").
10. **Journey**: milestones for this business, snap track, arrow buttons disabled at the ends, keyboard arrows.
11. **Impact**: four figures plus SDG selector (default first goal, AA contrast).
12. **Team**: head card (dark, larger gear, logo badge) plus others; real photos if present; the gear spin only if it is a real interaction (not focusable-for-nothing).
13. **Solar estimator** (Energy only, `/businesses/energy#estimate`): implement exactly the spec in appendix E using the `solar-estimator` global for all constants, presets and covers. Pure function `calcSolar(monthlyKwh, coverage, config)` in `src/lib/solar.ts` with unit tests for the worked examples. UI: building type buttons, range, number input, cover buttons, results (kW, panels, area, generation, CO2, trees, share), panel picture (max 60 tiles + "+ N more"), validation messages, CTA to `/contact` with the estimate prefilled (query parameter understood by the form in Phase 8), note text with the editable yield.
14. **O&M extras**:
    - **Story year switch** (2020/2026): contracts held count, cogs, contract cards with per-year pill text, narrative. Auto-switch to 2026 when visible only if the user has not interacted, and only if motion is allowed; announce the narrative change politely on user action only.
    - **Journey road** with bus: six stops alternating above and below, previous/next disabled at ends, card with "N of 3" cogs; bus moves by CSS transition, wheel spin limited to the move; autoplay (2.4 s) only with a visible pause, off by default under reduced motion.
    - **Gantt**: rows from real start/end dates; axis ticks positioned from the true scale; "today" marker from the current date; row buttons select and show scope; bar text hidden at 520px and below with label column adjusted.
    - **BRT route map** (appendix E): horizontal desktop and vertical mobile layouts, stations as focusable controls with arrow-key traversal, selection shows station name, position, depot, a panel of facts; legend ("Schematic, not to scale"); stations and depots come from the CMS; labels do not clip at the west/east edges (compute padding from label length).
15. **Other businesses** cards generated from the `businesses` collection (excluding this one), never hand-typed; the O&M card subtitle on the Energy page must not mention BRT.
16. **CTA band** (`contact` link with the business prefilled).
17. **Content rules in code**: a build-time check fails if the Energy page's rendered text includes "BRT" or "Bus Rapid Transit", or any business page includes a currency amount, a PO pattern or "74M".

## Files touched
`src/app/(frontend)/businesses/[slug]/page.tsx`, `src/components/business/*`, `src/components/map/*`, `src/lib/solar.ts`, `src/lib/gantt.ts`, `src/lib/route.ts`, tests.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] All three pages match the prototype in structure, copy and behaviour (reviewed side by side at four widths, light and dark). Differences are only the documented bug fixes.
- [ ] Changing any field of a business in the admin (every section, label, figure, project, map site, station, journey item, SDG, team member) changes the page after publish; sections with no data disappear together with their sub-nav link (no empty headings).
- [ ] Energy: services panel is populated on first paint; "Show on the map" filters and scrolls; no BRT text anywhere on the page, including the nav dropdown and the "other businesses" cards.
- [ ] Estimator: unit tests pass for the three worked examples (Clinic 75%: 37.2 kW, 64 panels, 205 m², 54,000 kWh, 42 t, 1,887 trees; Home: 2.8 kW, 5 panels, 15 m², 4,050 kWh, 3.1 t, 141 trees; 500,000 kWh at 100%: 4,138 kW, 7,074 panels, 4,614 t); empty, 0, negative, text, decimal, 49, 50, 500,000 and 10,000,000 inputs show a visible message or clamp with an explanation, never NaN or Infinity; preset highlight clears on manual change; focus outline visible; changing the CMS yield changes the results; the form CTA carries the estimate.
- [ ] Maps: deselect and reset work; counts computed from data; tooltip stays inside the box; the MEP side panel never overflows or hides content at 801 to 1100 px; all `abroad-*` entries appear in the outside-Pakistan list; a missing district id fails the build, not the browser.
- [ ] Route map: all 33 stations (or the CEMS-confirmed list) reachable and operable by keyboard; selecting a station shows information; no label clipped at either end at 360 px and 1920 px; vertical layout below 700 px has no overflow.
- [ ] Gantt axis labels sit at the correct positions for any date range, and "today" is computed (verify by mocking the clock to 2025, 2026-12 and 2032).
- [ ] BRT figures match the global rules on the O&M page (300M+ through the end of 2024, 86.5M in 2024, 300,000 to 345,000+ commuters a day, framed as made possible by CEMS O&M), all from `stats`; no JV or partner names, no contract values, no PO numbers (automated check on rendered HTML).
- [ ] Orbit, story auto-switch, journey road: pause works, off under reduced motion, no per-tick announcements.
- [ ] Tabs and steppers: arrow keys, Home/End, roving tabindex, ARIA wiring verified by tests.
- [ ] Counters and bar charts handle comma values and a max of 0.
- [ ] Gallery/photo credits readable (14px minimum) and every image has alt text.
- [ ] Lighthouse mobile 90+ on each of the three routes; LCP under 2.5 s; no CLS from the carousel or gallery images.
- [ ] Playwright covers: tabs, stepper, flagship bar select, own-sites carousel, map filter/select/reset, estimator happy path and edge cases, O&M story switch, route station select, journey buttons.

## Verification
`pnpm test:int && pnpm test:e2e`, keyboard-only walkthrough of each page, screen-reader pass on tabs, map and route.

## Out of scope
Hospitality and Poultry (Phase 6), project detail pages (Phase 7), forms (Phase 8).
