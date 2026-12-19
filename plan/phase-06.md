# Phase 6: Hospitality and Poultry

**Goal:** the two own-venture pages, fully CMS-driven, with the room selector, lightbox, Kalam distances, packages, reviews, biosecurity zones, farm facts and flock cycle. Hospitality includes a real enquiry form (spec D5), wired to the pipeline built in Phase 8 (the form component here is a thin wrapper; its server action ships in Phase 8; see the note in Acceptance).

**Prerequisites:** Phases 1 to 5. Read `appendix-data-inventory.md` sections I and J.

## Tasks

### Hospitality (`/businesses/hospitality`)
1. **Hero**: full-bleed image with overlay, breadcrumb, mark, h1 "Florid Hotel, Kalam" with the orange subline, lead, buttons "Find your room" and "Contact the hotel" (anchors that exist).
2. **Story** with 3-image mosaic and the "Our aim" block. **What makes Florid different** (6 cards + image with caption).
3. **Find your stay** (room selector): "Who is travelling?" chips (all, solo, couple, family, business); room tabs (arrows, Home/End, roving tabindex, `aria-controls`); decide and implement one non-matching behaviour: dim and mark "Not the best fit" while staying selectable. Gallery panel: main image, previous/next, thumbnails for however many photos the room has (not fixed at 5), swipe over 40 px, counter "n / N", "View full size" opening the shared lightbox with arrow keys and caption "Room · alt · n of N"; dynamic count text in the lead ("24 rooms, 9 private huts") computed from `rooms[].count`. The "Included in every stay" box comes from the CMS. The panel is not one big live region.
4. **Facilities** (9, icon by key), **Experiences** (3 tabs, arrow keys, image grid adapts to the number of images 1 to 6).
5. **Kalam places** (8): snap strip with arrow buttons disabled at the ends; and **distances**: bars `km/maxKm`, chips (any, 30, 60, 90 minutes) that **hide** rows beyond the limit with a visible "Showing N of 8 places" count (or keep dimmed rows but mark them for assistive tech: pick one and be consistent), "1 h 2 min" formatting, footnote, source of distances stored in the CMS.
6. **Solar power** section (image, 3 ticks, link to Energy that really goes to `/businesses/energy`).
7. **Packages** (4): no prices unless CEMS provides them; each package has an "Enquire about this package" button that opens `/businesses/hospitality#visit` with the package prefilled.
8. **Reviews** (4+): carousel with visible pause, advances every 7 s only when visible, not on hover/focus, never under reduced motion, no live announcement per tick, dots with accessible labels; supports 0 (section hidden), 1 (no controls) and many. Show only reviews with recorded consent; show source/date if provided.
9. **Team** card (Hamza Khan, Head of CEMS Hospitality), non-focusable decorative gear.
10. **Plan your visit**: contact cards (phone `tel:` with E.164 from settings, email, website, Google Maps link) **and** an enquiry form with dates (check-in before check-out, not in the past), guests (1 to 50), room type, name, email, phone, message, consent; uses the Phase 8 pipeline; until Phase 8 is implemented this task builds the UI against a typed `submitHotelEnquiry` function that you implement for real in Phase 8, so mark the Phase 8 dependency in the acceptance gate rather than faking the submit.
11. **Other businesses** (real links), footer. **Performance**: hero `priority`; room galleries lazy; thumbnails use small renditions; the page must stay under 3 MB transferred on first view.

### Poultry (`/businesses/poultry`)
12. **Hero** (light variant): lock-up, h1 with italic emphasis, lead, buttons, 3-photo mosaic with floating caption that does not hang outside the viewport (`left:-18px` at small widths).
13. **Numbers strip**: computed from farms and `stats` (5 sheds, 2 farms, 128,000 birds per flock, 6 flocks a year, 768,000 birds a year, 169 kW): editors change a farm, the strip updates; `.fig` values wrap safely at 320 px.
14. **Approach** (copy + 3 pillars), **Biosecurity**: four-layer diagram (buttons whose insets nest; later DOM order is on top), **a single control set** (no duplicate pill row, or the pill row replaces the diagram on small screens), detail panel with "Layer N of 4 · Name", paragraph and tick list; labels never clip at 320 px; "Between every flock" card with the four steps (Empty, Clear, Wash and disinfect, Rest and prepare).
15. **Controlled environment** (6 cards), **Farms** (2 cards with spec grids, capacity share bar computed from data, timeline from farm start years), **Flock cycle** (5 cards, six-dash footer computed from flocks per year), **Solar** (image + bars computed `value/total`).
16. **Team** (Dr Inam, "About 30 people"), **Other businesses**, **CTA** (email, phone, and a link to `/contact?business=poultry`).
17. All strings escaped/rendered through the shared components (no unescaped HTML from the CMS).

## Files touched
`src/app/(frontend)/businesses/[slug]/page.tsx` (extend to route the two templates), `src/components/hospitality/*`, `src/components/poultry/*`, `src/lib/hotel-distances.ts`, `src/lib/poultry-stats.ts`, tests.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] Both pages match the prototype (side by side at four widths, light and dark); differences are documented fixes only.
- [ ] Room selector: works with 1 to 8 rooms and with rooms having 1 to 12 photos; filters behave as designed for every chip; keyboard and swipe navigation work; lightbox traps focus, returns focus, supports Escape and arrows; no hardcoded 4 rooms or 5 photos remain (grep).
- [ ] Distances: bars and times computed from data; time chips behave as specified with 0 results, 1 result and all results; rows with equal km do not break; the maximum is recomputed when data changes.
- [ ] Reviews carousel: pause works, no autoplay under reduced motion, 0/1/many cases fine; a review without consent never renders.
- [ ] Packages contain no invented prices or durations.
- [ ] Hotel enquiry form: validation (dates, guests, email, consent) with accessible errors; real submission is verified after Phase 8 (record in the Phase 8 checklist); no fake success path exists in the code.
- [ ] Poultry numbers strip, share bar, KW bars, capacity totals and cycle footer are computed; editing a farm in the CMS changes every dependent figure; the totals check (102,000 + 26,000 = 128,000; x 6 = 768,000; 121 + 48 = 169) is a unit test.
- [ ] Biosecurity: one set of controls reachable in Tab order; every layer label fits at 320 px; keyboard and screen reader read "Layer N of 4: name".
- [ ] Page weight: Hospitality under 3 MB on first view (measured with the network throttled to 4G, cache disabled); all images lazy except the hero; no image over its display size by more than 2x.
- [ ] Spelling fixed (Mastuj Lake, Matiltan) consistently and approved.
- [ ] Lighthouse mobile 90+ on both routes; LCP under 2.5 s; CLS 0 from galleries.
- [ ] Playwright covers: room filter + tab + gallery + lightbox, experiences tabs, distance chips, review controls, zone select, enquiry validation errors.
- [ ] No console errors; axe zero serious or critical.

## Verification
`pnpm test:e2e`, keyboard-only pass, throttled-network page-weight check, screen-reader pass on selector and zones.

## Out of scope
The enquiry server action and emails (Phase 8), project pages (Phase 7).
