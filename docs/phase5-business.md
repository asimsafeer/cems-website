# Business pages (Phase 5): how Energy, MEP and O&M are built

One template renders `/businesses/energy`, `/mep` and `/om` from the `businesses` collection. Hospitality and Poultry have their own routes (Phase 6); `/businesses/<anything else>` is a 404.

## Where things come from

| Page part | Source |
| --- | --- |
| Hero, overview, services, approach, section headings, CTA | `businesses` (tabs Hero, Page sections, Section text). Each heading group has a **Link text in the "On this page" row**; a section with no content disappears together with its pill. |
| Figures (hero, flagship numbers, impact, totals) | Typed on the business, or a **figure key** that takes the number from `stats` (the BRT figures on O&M do this, so they are edited once). A caption typed on the page overrides the stored one. |
| Flagship cards | `flagshipCards` (curated, each linking its main project). With no curated content and no figures, bars or timeline, the flagship projects of the business are used. |
| Own solar (Energy) and gallery (MEP, O&M) | `ownSites`, `gallery`, with the focal point and credit from Media. An image that still needs clearing is not shown on the live site; on a preview or in draft it shows and the server logs a warning. |
| Totals under the photos | `mediaTotals`: typed, a figure key, or **computed** (total kW of the own sites, number of own sites). |
| Where we work | `map` (work types and the places with what was done there) and `locations` (districts, province, country for places abroad). Districts, provinces and places abroad are counted; `{districts}` and `{abroad}` in the heading are filled in. A place naming a district with no outline fails the build. |
| Journey | `journey` (milestones tagged with the business). On O&M the same list is the **road**: each stop's "contracts held" is shown as `N of 3`. |
| Solar estimator | Constants, presets, covers and limits come from the `solar-estimator` global; the section copy from `businesses.estimator`. |
| O&M story, Gantt, route | `om.story`, `om.contracts`, `om.gantt` (real dates), `om.stations`, `om.routeInfo`, `om.routeFacts`. |
| Other businesses | The `businesses` list, never typed. The card text is the **menu subtitle** (neutral), never the card description: the O&M description mentions the BRT, which must not appear on Energy. |

Loader: `src/lib/pages/business.ts` (cached with the tags in `BUSINESS_TAGS`; draft mode reads drafts uncached). Components: `src/components/business/*`. Pure logic: `src/lib/solar.ts`, `gantt.ts`, `route.ts`, `businessTotals.ts`, `rovingTabs.ts`.

## Rules in code

- `pnpm check:content` scans `src/components/business`, the route and the logic files: no sentences, placeholders or content-rule breaches in code. Short interface labels live in `components/business/labels.ts`.
- `tests/e2e/business.e2e.spec.ts` checks the rendered pages: no BRT on Energy (including the menu and other-business cards), no money, PO numbers or "74M" on any page, the approved BRT figures on O&M.
- Only what a card shows leaves the server for client components (the other-business view has no description).

## Estimator

`calcSolar(monthly, coverage, config)` is pure. Examples (all tested): Clinic at 75%: 37.2 kW (shown 37), 64 panels, 205 m², 54,000 kWh, 42 t, 1,887 trees. Home 450 kWh at 75%: 2.8 kW, 5, 15, 4,050, 3.1 t, **142** trees. 500,000 kWh at 100%: 4,138 kW, 7,074 panels, 4,614 t.

The plan text said 141 trees for Home. The formula and the approved prototype round to nearest (141.56), so the page and tests use **142** (decided with the owner).

Input: empty or text shows a message and keeps the last result; below the minimum or above the maximum clamps with an explanation; decimals round to whole kWh. The result is announced on commit only. The CTA goes to `/contact?business=energy&estimate-kw=&estimate-kwh=&estimate-cover=` (read by the enquiry form in Phase 8).

## Import and databases

Phase 5 adds three migrations (`phase5_business_template`, `phase5_section_nav_labels`). A database that already has the Phase 3 import gets the new fields by running `payload migrate` then `pnpm migrate:content` again (idempotent). That includes the Neon preview (about 45 minutes over the network) and, after the merge, production.

`pnpm seed:pages` now also seeds complete Energy, MEP and O&M pages (`scripts/lib/seedBusinesses.ts`) for Playwright: comma figures, two places abroad, a long station name, 33 stations, a timeline row that ends after today.

## Needs a person

- A keyboard and screen-reader pass (VoiceOver) on tabs, map and route map.
- CEMS to confirm the 33 station names against the operator's official list.
- Photos that still need rights cleared are hidden on the live site until cleared (see `docs/media-rights.md`).
