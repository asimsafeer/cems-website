# Hospitality and Poultry (Phase 6): how the two pages are built

`/businesses/hospitality` and `/businesses/poultry` have their own templates but share the `businesses` record, the shell, the "other businesses" cards and the Media, Tabs, Carousel, Lightbox and `useAutoplay` components. The route is `src/app/(frontend)/(site)/businesses/[slug]/page.tsx`: it dispatches the two slugs to `HotelPage` and `PoultryPage`; Energy, MEP and O&M use the Phase 5 template; any other slug is a 404.

## Where things come from

| Page part | Source |
| --- | --- |
| Hero, buttons, hero photos | `businesses` (Hero). Poultry heading: `*words*` in the second line are set in italics. |
| Section headings, intro and extra paragraphs, **photos beside the text** | `businesses.sections[]`, keyed by section (`story`, `different`, `stay`, `facilities`, `experiences`, `kalam`, `power`, `packages`, `reviews`, `team`, `visit`, `others`; poultry: `approach`, `biosecurity`, `environment`, `farms`, `cycle`, `solar`, `team`, `others`, `contact`). Extra paragraphs are used **in order**: Kalam 1 = text above the time chips, 2 = note under the distances; Visit 1 = note under the intro; Team 1 = the head's line (hotel) or the head's line and then the team card line (poultry); Biosecurity 1 = text in "Between every flock"; Environment 1 = note under the cards; Approach 1 and 2 = the two paragraphs; Contact 1 = closing text. Photos in a section: story 3 (mosaic), different, power, reviews, team (hotel); biosecurity, solar (poultry). |
| Story, aim, solar text, distance source and note, included-in-every-stay, address, Maps link | `businesses.hotel` |
| Rooms, facilities, differences, experiences, Kalam places, distances, packages | collections `rooms`, `facilities`, `differentiators`, `experiences`, `kalam-places`, `kalam-distances`, `packages` |
| Reviews | `reviews`. Only **published reviews with `consentGiven`** are read (the query filters, then `visibleReviews` filters again). Role, source and month are shown if present. |
| Phone, email, website | `site-settings.florid` (`tel:` is built only from a valid E.164 number: `src/lib/phone.ts`) |
| Poultry numbers, share bar, timeline, solar bars, cycle dashes, headings with numbers | **Added up from `farms`** (`src/lib/poultry-stats.ts`). Wording carries tokens: `{sheds}`, `{farms}`, `{birds}`, `{flocks}`, `{birdsYear}`, `{kw}`; `{shedsWord}` gives "five", `{ShedsWord}` "Five", `{farmList}` "Naguman (four sheds) and Chamkani (one shed)". Where the farms disagree (flocks a year) the page says "6 to 8" instead of guessing. |
| Biosecurity layers, controlled environment, flock cycle | `biosecurity-zones`, `environment-items`, `cycle-steps` |
| Hotel counts ("24 rooms, 9 private huts") | Added up from `rooms[].count` by type (room or hut). A kind is only counted when **every** room of that kind has a count; a sentence with an unknown `{rooms}` or `{huts}` is left out. Counts are empty today because CEMS has not given the Deluxe / Standard split (README section 5, item 12), so the live lead shows only the second sentence until they do. |

Loaders: `src/lib/pages/hotel.ts` and `poultry.ts` (shared helpers in `common.ts`; tags `HOTEL_TAGS`, `POULTRY_TAGS`). Pure logic with unit tests: `hotel-distances.ts`, `hotel-rooms.ts`, `reviews.ts`, `hotelEnquiry.ts`, `poultry-stats.ts`, `biosecurity.ts`, `emphasis.ts`.

## Decisions

- **Rooms that do not match the chosen traveller** are dimmed and marked "Not the best fit"; they stay selectable and in the Tab order. Matches say "A good fit". The selection moves to the first match when the current room stops matching; a status line speaks the result (the panel itself is not a live region).
- **Drive-time chips hide** places beyond the limit and show "Showing N of M places". With none left a message and "Show all places" appear.
- **Biosecurity has one control set at a time**: the nested diagram from 700 px up, the pill row below (the other is `display:none`, so it is out of the Tab order). Visible text is the layer name; the number comes from a CSS counter, and the accessible name is "Layer N of 4: name" (WCAG 2.5.3).
- **Hotel enquiry form**: full client validation (dates not in the past, check-out after check-in, at most 60 nights, guests 1 to 50, email, consent, honeypot). A valid submit calls `submitHotelEnquiry`, which **has no success path until Phase 8**: it returns `not-available` and the form shows an honest message with the hotel's phone, email and website. Phase 8 replaces only that function body (and adds Turnstile and the server action). No fake success exists in the code.
- Package "Enquire" buttons go to `/businesses/hospitality?package=<name>#visit` and the form preselects the package. No prices or durations are stored or shown.

## Schema additions (migrations `phase6_venues`, `phase6_hotel_distance_heading`)

`rooms.kind` (room or hut), `farms.milestone`, `businesses.sections[].images[]` (photo and caption), `businesses.hotel.distanceHeading`, and under `businesses.farm`: `betweenEyebrow`, `betweenHeading`, `teamNoteRole`, hero caption, strip labels, timeline "today" line, cycle note, solar total note. The importer (`businesses.ts`, `venues.ts`) fills them; run `payload migrate` then `pnpm migrate:content` on any imported database (done on `cems_final`; **not** on Neon).

## Checks

- `pnpm test:int`: `venues.logic.int.spec.ts` (totals 102,000 + 26,000 = 128,000, x 6 = 768,000, 121 + 48 = 169, shares 79.7 / 20.3, tokens, distances, rooms, reviews, enquiry rules) and `venues.components.int.spec.tsx` (room selector with 1 to 8 rooms and 0, 1, 12 photos, distances with 0, 1 and all results, reviews with 0, 1 and many, biosecurity, enquiry form, and a grep that no fixed room, photo or place count is hardcoded).
- `tests/e2e/hospitality.e2e.spec.ts` and `poultry.e2e.spec.ts`: five widths without errors or overflow, selector, gallery, swipe, lightbox, experiences, Kalam strip, distances, reviews (pause, reduced motion), enquiry validation and honest result, biosecurity controls and label clipping at 320, 700, 900 and 1100 px, computed figures, a CMS round trip (editing a farm changes the strip, the share, the solar bars and the headings), axe in light and dark.
- `pnpm check:weight` (run against a built site): first-view weight of both pages with the cache off and 4G throttling; Hospitality must stay under 3 MB; only the hero may load eagerly; no image served at more than twice its display size.

## Measured (2026-12-17, local production build on the imported content)

- **Page weight** (4G profile, cache off, `pnpm check:weight`): Hospitality 0.41 MB at 390 px and 0.67 MB at 1280 px; Poultry 0.36 and 0.50 MB. Only the hero loads eagerly; no page image is served at more than twice its display size.
- **Lighthouse mobile** (Lighthouse 12, simulated slow 4G): Poultry performance 91 to 93, accessibility 96, best practices 100, SEO 100, CLS 0. Hospitality accessibility 97, best practices 100, SEO 100, CLS 0; performance 70 to 88 from run to run because Total Blocking Time swings with machine load (the Mac was at a load average above 100). **LCP is 3.1 to 3.5 s on both pages, the same as the Phase 5 pages (Energy 3.4 s) and About (3.4 s): it is limited by the render-blocking stylesheet and the first paint (FCP 1.4 s), not by the hero image (its load takes about 25 ms).** The 2.5 s target and a stable 90+ on Hospitality need a re-measure on a Vercel preview; the stylesheet is the shared cost to attack site-wide.
- **Re-measured on a quiet machine against the published Neon preview content (2026-12-18):** Hospitality performance 91 (83 on the first, cold run), accessibility 97, best practices 100, SEO 100, CLS 0, TBT 90 ms; Poultry performance 92 to 93, accessibility 96, best practices 100, SEO 100, CLS 0. **LCP is still 3.1 to 3.4 s (target 2.5 s)**, shared with every page of the site. The Vercel preview itself is behind Vercel login, so this was a local production build reading the preview database, not the deployed URL.
- Done to help: the unused Geist Mono font (a template leftover, 71 KB on every page) was removed; the heavy Hospitality sections (room selector, experiences, Kalam, reviews, form) hydrate in separate steps.
- **Prototype comparison** at 360, 768, 1280 and 1920 px, light and dark: page heights match within 1 to 3 % (Hospitality at 768 px is 9 % shorter), apart from the documented differences below. Fixed after the comparison: environment icons were half size (the icon set was declared 48 x 48 but drawn on a 24 x 24 grid, a Phase 1 data bug), solar ticks, thumbnail strip width, Kalam arrows aligned right.
- **Keyboard-only pass** (scripted Tab traversal at 1280 and 360 px): every control is reachable, no trap, focus ring visible (including date fields), one tab stop for the room tabs, the disabled Kalam arrow is skipped, one biosecurity control set at each width.

## Needs a person

- VoiceOver pass on the room selector, the lightbox and the biosecurity layers (the keyboard pass above does not replace it).
- Sign-off of the visual differences: the "Not the best fit" label; time chips hide places; the hotel form (new); biosecurity pills replace the diagram below 700 px; Poultry heading italics now come from `*...*` marks; the hero caption sits inside the viewport on small screens; the bars and totals are computed; the Reviews section is hidden until consent exists.
- Lighthouse on a Vercel preview (see above).
- CEMS: the room counts per type, where the distances come from, spelling (Mastuj Lake, Matiltan) approval, written consent for each review (all four are drafts until then), the full name of Dr Inam, and the poultry partner.
- Phase 8: replace `submitHotelEnquiry`, add Turnstile, and verify real delivery to the hotel inbox (acceptance box "real submission verified" stays open).
- Neon preview and production still need `payload migrate` and the content import for the new fields (not run: it changes shared databases).

## Site-wide LCP work (branch `perf-lcp-sitewide`)

Lighthouse mobile medians of three runs each, simulated slow 4G, local production build (before, then after):

| Page | FCP | LCP |
| --- | --- | --- |
| Home | 1426, 816 ms | 3623, 3487 ms |
| About | 1374, 807 ms | 3081, 2833 ms |
| Poultry | 1372, 808 ms | 3294, 2794 ms |
| Hospitality | 1378, 809 ms | 3469, 3112 ms |

What changed, in order of effect: (1) `experimental.inlineCss` puts the 28 KB stylesheet in the HTML, which removes the render-blocking request chain and takes about 0.6 s off every first paint; (2) Hospitality and Poultry became their own routes (`businesses/hospitality`, `businesses/poultry`), because all five business pages shared one route module and so every one downloaded the client code of all three templates (the hotel form with zod, the estimator, the route map); Poultry went from 262 to 206 KB of JavaScript; (3) the header and footer logos have a `sizes` hint (they were fetched at 1080 px for 142 px) and the header logo no longer competes with the hero via a preload; (4) priority images carry `fetchpriority="high"`; (5) the admin bar (editors only) loads its code after the page is interactive.

**The 2.5 s target is not met**: LCP is 2.8 s (Poultry, About) to 3.5 s (Home). What remains is about 120 KB of framework JavaScript that Lighthouse's simulation counts before LCP, plus Home's 500 KB of hero photos. Further steps, not done: drop the Payload template's theme providers (they serve only the unused template pages), shrink Home's first slide, and measure on the deployed site where the real network and CDN apply (the simulation is pessimistic for text pages whose observed LCP is about 0.3 s).

### Result: LCP target met (Lighthouse 13.8, the version PageSpeed Insights runs)

Median of three mobile runs, simulated slow 4G, final build, local:

| Page | Perf | FCP | LCP | TBT | CLS | A11y | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 95 | 0.81 s | 1.75 s | 226 ms | 0 | 96 | 100 | 100 |
| About | 96 | 0.82 s | 0.82 s | 227 ms | 0 | 96 | 100 | 100 |
| Poultry | 98 | 0.81 s | 0.81 s | 168 ms | 0 | 96 | 100 | 100 |
| Hospitality | 96 | 0.81 s | 2.20 s | 186 ms | 0 | 97 | 100 | 100 |

Lighthouse 12.8 (used for the numbers above this section) has no "same-frame text LCP" rule, so it charged text pages with all JavaScript and showed 2.7 to 3.5 s; on 13.8 a text LCP in the first-paint frame equals FCP. Two further fixes made in this pass: the Payload template's `html { opacity: 0 }` rule (the whole page was blank without JavaScript and hidden until a script ran; a Playwright test now covers `javaScriptEnabled: false`), and the Archivo font is `display: optional` so the web font can never swap in after first paint and shift the layout (it is preloaded, so it is normally ready; on a very slow first visit the fallback font stays for that page view). Without the opacity trick the swap showed as a 0.0013 shift in the component lab.
