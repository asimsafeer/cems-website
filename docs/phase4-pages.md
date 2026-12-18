# Home and About (Phase 4): how the pages are built

Both pages are fully driven by the CMS. Nothing an editor owns is written in code except short interface labels ("Explore →", "Pause slideshow"). `pnpm check:content` fails if a sentence, a `href="#"`, a TODO or a content-rule breach appears in the page code.

## Where things come from

| Page part | Source |
| --- | --- |
| Hero text, slides, section headings, CTA bands, SEO | globals `home` and `about` (`src/globals/pages.ts`) |
| Figures (counters, impact) | global `stats`, picked by key; "areas reached" is **counted** from `locations` where Outreach is ticked, never typed |
| Five businesses, orbit, business cards | collection `businesses` (order field), `logoLight`, `logoDark`, `cardImage`, `cardDescription`, `aboutDescription` |
| Values | one list on the `about` global; ticked "Show on Home" ones also appear on Home; the "example" line is shown on About |
| Selected projects | `projects` ticked "Featured on Home"; card text in `homeCard`; `homeCard.order` sets the order; big figure gives the orange card, otherwise the first photo, otherwise a text card (a photo that needs clearing is dropped from the published version) |
| Recognition | `recognitions` and `issuers`; filter counts are computed |
| Clients marquee | `clients` with "Show in the logo banner" ticked. None ticked: no section. 1 to 5: a still, wrapped grid. 6 or more: two moving rows |
| SDGs | Home: `sdgs` ticked "Show on Home"; About: `about.sdgContributions` and `about.defaultSdg` |
| Journey | `milestones` ticked "Show on About" |
| Outreach map | `districts` (outlines) and `locations` (Outreach ticked); province summaries from `about.provinces`. Server-loaded, no file is fetched in the browser. `{areas}` in the outreach intro is replaced by the counted number |

Loaders: `src/lib/pages/home.ts` and `about.ts` (cached with the tags in `docs/revalidation.md`; draft mode reads drafts uncached). Page code only renders what they return.

## Interaction rules

- Hero slider and orbit use `src/lib/useAutoplay.ts`: never start under reduced motion; stop off screen and in a hidden tab; wait while the pointer is over them or keyboard focus is inside; the visitor's own pause is permanent until they press play. The hero announces a slide only when the visitor changes it; the orbit caption is not a live region.
- Recognition cards are buttons without headings. The lightbox (`ui/Lightbox.tsx`) walks the filtered list and returns focus to the card.
- The map (`components/map/DistrictMap.tsx`, logic in `src/lib/map.ts`) is filter-agnostic: Phase 5 passes work-type chips instead of provinces. Pins are one keyboard group (arrow keys, Enter), the location list is the accessible equivalent.

## Test content

`pnpm seed:pages` writes a small complete Home and About (uses images in `public/brand`; set `R2_PUBLIC_URL=http://localhost:3000` before building and serving so they load). CI runs it before the build. The real content comes from `pnpm migrate:content`.

## Choices that need CEMS

- All imported clients have the banner switched off (permission pending, decision D20), so the live Home shows no clients section until CEMS approves.
- The "Innovation" value has no example line and uses a placeholder icon (decision D8).
- The fourth featured project card has no photo in the published version (rights).
