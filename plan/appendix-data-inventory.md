# Appendix: data inventory and behaviour spec

Source of truth for schemas and interactions. Everything here was read from the prototype in `site/`. Phase files refer to sections of this appendix. Where the prototype stores positional tuples, the CMS uses named fields.

---

## A. Design system

- Colours: charcoal `#1E1E1E`, orange `#EA7622`, orange for text `light-dark(#b9550c, #f39147)`, white page background, panel `light-dark(#f5f5f5,#1c1c1c)`, line `light-dark(#e3e3e3,#2d2d2d)`, mute `light-dark(#555,#b0b0b0)`. The site follows the OS light/dark preference (`color-scheme: light dark`); there is no toggle.
- Font: Archivo 400, 600, 700, 800 (500 is loaded but unused). Self-host with `next/font`.
- Type scale: h1 `clamp(38px,4.6vw,58px)` / 1.05 / -0.025em; h2 `clamp(30px,3.4vw,42px)` / 1.1; h3 20px; figures `clamp(30px,3vw,40px)` weight 800; body 17px (16px at 800px and below); small 14px (some pages use 15px: pick 14px).
- Layout: `.wrap` max 1200px; section padding `clamp(56px,7vw,96px)` block, `max(5vw,20px)` inline; `scroll-padding-top: 110px`; `body { overflow-x: clip }` must NOT be used to hide overflow bugs in the rebuild.
- Radii: 999 (buttons, pills), 22 (large images), 18 (cards), 16, 14, 10, 6.
- Z-index: lightbox 50, mobile menu 40, dropdown 30, sticky nav 20.
- Breakpoints (unify): 1100, 1000, 800, 600, 520. Nav breakpoints from the prototype: 980, 880 (burger), 420.
- Motion: finite transitions only, plus (a) logo marquee (60s linear infinite, rows 45s and 53s, second row reversed, pauses on hover and off-screen). Prototype also has endless JS loops that the rebuild must give pause controls or remove: hero slider (6s), About orbit (3s), hero orbits on business pages (3.2s), review carousel (7s), team crowd wave (1.4s), team hub spin (40s), spoke flow (1s).
- Hover/focus: `:focus-visible { outline: 3px solid orange; outline-offset: 3px }`. Buttons have no hover state in the prototype: add one.
- Tokens that were hard-coded and must become tokens: dark greys (`#2e2e2e`, `#333`, `#3a3a3a`, `#1a1a1a` and others), darker orange `#c85d10`, map highlight `#f6b888`.
- Marquee edge fades used an undefined `--mqbg` (always white, wrong in dark mode). Define it.

## B. Shell (every page)

**Header** (sticky, charcoal `rgba(30,30,30,.97)`): logo `cems-logo-white.png` (44px tall, 36px at 520px and below) linking home; links Home, About us, Our team, Businesses (dropdown), Projects, Contact; CTA button ("Start a project" or "Contact us") to the enquiry form; burger at 880px and below. Current page has `aria-current="page"`.
**Businesses dropdown:** 5 entries (logo 34px, name, subtitle): Energy "Solar, energy efficiency, hydropower"; MEP "Building services design and supervision"; O&M "Operation and maintenance of critical infrastructure" (prototype says "Peshawar BRT operation and maintenance": **must not appear on Energy**; use the neutral wording everywhere); Hospitality "Florid Hotel Kalam"; Poultry "Broiler production and food security". Opens on hover (hover devices, 881px and up) and on click; Escape closes and returns focus to the trigger; arrow keys move between items; closes when focus leaves.
**Mobile menu:** panel under the nav, dropdown becomes accordion; needs focus management and Escape.
**Sub-nav** (business pages, About, Hospitality, Poultry, Projects, Team): pill row of in-page anchors with scroll-spy (`rootMargin -45% 0 -50% 0`), centring the active pill. Must be a real `nav` with a label.
**Footer** (identical on all pages): brand column (logo, address "Tasneem Plaza, 7th floor, Office 7/3, Fakhr-e-Alam Road, Peshawar Cantt", `connect@cemsglobal.org`, 091 7086780, LinkedIn, Facebook, Instagram); Businesses (5); Company (About us, Our team, Projects, Recognition, Contact us); Florid Hotel Kalam (page link, floridhotels.com, 0315 2006466, inquiries@floridhotels.com); legal row "© {current year} Creative Engineering & Management Services (CEMS). All rights reserved." and "Peshawar, Pakistan". All values come from the `site-settings` global; the year is computed.
**Transitions:** cross-document view transition where supported. Drop the 170 ms JS fade and the `GH.u` link-rewriting hack from `site.js`; use real hrefs.
**Business-of-interest logo rule:** Energy dark logo on light backgrounds.

## C. Collections and globals (target CMS model)

| Collection / global | Fields (summary) | Source arrays |
|---|---|---|
| `businesses` | slug, name, shortName, logoLight, logoDark, cardImage, navSubtitle, cardDescription, aboutDescription, accentColour, order, contactEmail, template sections (see section E) | index `BIZ`, about `BIZ`, nav, contact `BIZ`, each page's `D` |
| `projects` | title, slug, businesses[] (multi), client?, place, regions[], year?, yearLabel?, sector, scope (rich text), figure{value,label}?, flagship, featuredOnHome, programme (bool: covers many sites), sites[] (strings), photos[], related documents (reverse) | `P`, `MEP`, `FEAT`, flagship lists |
| `case-studies` | slug, business, tabLabel, title, image?, alt, credit, meta[3], intro, numbers[3]{value,label}, stages[3]{label,text}, relatedProject | `CASES` |
| `documents` | title, project (relationship, NOT matched by title), type (Work order, Task order, Certificate), issuer, issuedMonth, file (PDF), redactionChecked (bool + who + when), published only if checked | `DOCS` |
| `people` | name, title, units[] (many-to-many), isLeader, photo?, consentToPublish, order | `DIR`, `CEO`, `UNITS.team`, business `team` |
| `units` | slug, name, shortName, group (biz/corp), accentColour, logo or iconKey, description, head (person), headTitle, staffCount?, staffLabel?, order | `UNITS` |
| `milestones` | year (text), sortYear (number), title, text, business?, major | `MS`, per-business `journey` |
| `recognitions` | issuer (relationship), title, period (text), sortDate, image, alt, description | `REC` |
| `issuers` | key, label | `RF` |
| `clients` | name, logo?, wordmarkOnly, wide (bool), showInBanner (permission), order | `LOGOS`, `WORDMARKS` |
| `districts` | id, name, province, centroid, path (from the JSON) | `pakistan-districts.json` |
| `locations` | name, province, districts[], businesses[], highlights[] | `LOC`, business `sites` |
| `sdgs` | number, name, colour, icon (svg) | `SDGS`, `SDG` |
| `rooms` | slug, name, location, strap, description, highlights[4], idealFor, suitableFor[] (solo, couple, family, business), photos[] (any number, not fixed at 5), count | `ROOMS` |
| `facilities`, `differentiators`, `experiences`, `packages`, `reviews`, `kalam-places`, `kalam-distances` | see section I | hospitality arrays |
| `farms` | name, image, alt, tag, place, sheds, shedSizeFt, birdsPerFlock, flocksPerYear, solarKw, solarNote, description | `FARMS` |
| `biosecurity-zones`, `environment-items`, `cycle-steps` | see section J | poultry arrays |
| `faqs` | question, answer (rich text), page, order | contact FAQ (6) |
| `jobs` | title, business, location, type, description, open (bool), closes | new |
| `enquiries` | read-only submissions (see section L) | new |
| `applications` | careers submissions with CV | new |
| `media` | alt (required), credit, rights (cleared, needs-clearing, own), focal point, sizes | all images |
| `redirects` | from, to | old `.html` URLs |
| global `site-settings` | address, phone display + E.164, email, social links (3 only), hotel contact, map query, hours?, whatsapp?, footer legal, analytics id | footer, contact |
| global `stats` | named single-source figures: BRT journeys, 2024 journeys, commuters, CEMS BRT staff, generators, UPS, back-up MW, flow meters, headcount, solar MW, etc., each with unit, display text, source note | repeated figures everywhere |
| global `home`, `about`, `team-page`, `contact-page`, `projects-page` | hero copy, section eyebrows/headings/leads, CTA bands, SEO fields | hardcoded page copy |

Every public collection has `_status` draft/published, SEO fields (title, description, OG image) and `order` where lists are ordered.

## D. Home (`index.html`) and About (`about.html`)

**Home sections in order:** hero slider → Five businesses → CEMS in numbers → Who we are (4 values) → Selected projects → BRT spotlight → Businesses we own and run (Florid, Poultry) → Recognition (filter + lightbox) → Clients marquee → SDGs → CTA.

- `SLIDES` (3): image, title, caption. Add alt text field and a pause button. Autoplay 6 s, pauses off-screen and when the tab is hidden, no autoplay with reduced motion; dots (`aria-pressed`), previous/next, keyboard operable; clicking a dot must not permanently disable the pause logic bug (prototype stops autoplay forever on a dot click: acceptable only if a visible play/pause control exists).
- `BIZ` index (5): name, logo, cardImage, description, link. Cards 4:3 image, 56px logo tile bottom-left, "Explore →". Grid 5 columns → 3 (1100) → 2 (600, last card full width).
- In-numbers (hardcoded in the prototype, move to CMS, values from `stats`): 320+ people, 100+ building services projects in three countries, 5.2 MW solar designed, 300M+ BRT journeys. Counters.
- Who we are: image `brt-dewatering.jpg`, copy, 4 values (see D8), link to About.
- `FEAT` (4): either `stat` (big value + label, orange gradient block) or image+alt; kicker, title, paragraph, 2 mini stats. Rebuild as relationships to `projects` with a "featured on home" flag. Link each card to its project page.
- BRT spotlight: background image, copy, 3 counters (300M+, 345,000+, 250), link to O&M.
- Ventures: two image cards (Florid, Poultry) from business records.
- `REC` (9) + filter All / TransPeshawar (4) / UNHCR (5) with counts. Cards are `button`s containing the image, issuer, title, period. Lightbox: focus trap, inert background, scroll lock, `aria-labelledby`, Escape, arrows within the filtered list, focus returns to the opener; prev/next buttons vertically centred.
- Clients marquee: 20 logos + 9 wordmark-only clients in 2 rows of equal count; tiles 200×104 (wide logos 270px); duplicate set `aria-hidden` including wordmarks; under reduced motion show one set only; pause button; defined edge-fade colour for dark mode. `LOGOS` entry `rf` is "Poultry partner" (placeholder: needs the real name); `peek-freans` is labelled "English Biscuit Manufacturers" (confirm). Only show clients with `showInBanner`.
- SDGs: 10 goals (2, 6, 7, 8, 9, 10, 11, 12, 13, 15) static icon grid; lead says "ten of the seventeen goals".

**About sections:** hero (breadcrumb, h1, 4 figures, orbit) → Who we are (vision, mission list of 6) → Values (5) → Businesses (5 cards) → Journey timeline (7) → Outreach map (25 areas) → Impact (8 figures + SDG selector of 10) → CTA. Sub-nav: Who we are, Our values, Our businesses, Our journey, Our outreach, Our impact (add scroll-spy: the prototype forgot it).
- Orbit: 5 planets at 72° steps, radius 37.5%, needle rotates clockwise cumulatively, caption; autoplay 3 s must have pause control, pause off-screen, and respond to focus (prototype ignores keyboard focus). Planets link to `#biz-{id}`.
- Hero figures: 300M+ (counter), 5.2 MW (not counted in the prototype: support decimals), 25 areas, 300+ people. Replace hardcoded 25 with `locations.length` and the people count with `stats`.
- `MS` (7): 2017 founded (major); 2020 first BRT contract (O&M); 2023 UNHCR frame agreement (Energy); 2023-24 recognised by TransPeshawar (O&M); 2024 5.2 MW of solar (Energy); 2024 Florid opens (Hospitality, major); 2026 all three BRT contracts (O&M). Horizontal scroll-snap track, arrow buttons disabled at ends, keyboard arrows.
- `IMP` (8): 5.2 MW, 5,800 t CO2/yr, 76 education facilities, 16 health facilities, 300M+ BRT journeys, 31,000 t CO2/yr (needs source), 768,000 birds/yr, 5 sheds. Show the business tag (the prototype stores it but never shows it).
- `SDG` about (10, order 10, 8, 13, 7, 12, 2, 11, 9, 15, 6; default Goal 7): colour, contribution text, delivering business. Selector buttons need adequate contrast when not selected (prototype uses opacity .55).
- Map: see section F.

## E. Business pages (Energy, MEP, O&M): one template

Section order: hero (breadcrumb, mark, h1 two lines, lead, 2 buttons, 4 hero figures, orbit with 5-6 services) → Overview ("Who we work for" 2×2 cards, partner pills) → Services (vertical tabs: proof figure, "What we deliver", "Where we have done it", link row) → Approach (5-step stepper) → Flagship projects (headline card with 4 numbers and bar chart; 4 flagship cards) → Energy: "Solar we built and run ourselves" carousel / MEP: Project gallery / O&M: gallery of 6 services → "Where we work" map (Energy, MEP) or BRT route map (O&M) → Journey → Impact (4 figures + SDGs) → Team → Solar estimator (Energy only) → Other businesses → CTA. O&M has additionally: story year switch (2020/2026) and the "From one contract to all three" road.

Shared `D` fields (rebuild as a `businesses` group, positional tuples become named objects):
`heroFigs[4]{value,suffix,label}`, `intro`, `body[]`, `partners[]` (text pills; use `clients` relation where a logo exists), `serve[4]{icon,title,text}`, `services[5-6]{icon,name,short,description,figure{value,suffix,label},delivers[],examples[]}`, `steps[5]{title,text,bullets[3],example}`, `flag{nums[4], bars[3]{label,value,note,unit}, unit?, decimals?}`, `types{key:{label,colour}}` (map filter categories), `flagships[4]{type,meta1,meta2,title,figure,description,list[]}` (relate to `projects` flagged flagship), `own[3]` (Energy: name, where, photos[], kw, type, description) or `gallery[6]` (MEP and O&M: name, where, image, alt, credit, sector/contract, scope, description), `sites[]{districtId,label,province,items[{type,text}]}`, `provs`, `journey[6-8]{year,title,text,tag,major}`, `impact[4]`, `sdg[4-5]{goal,title,colour,text}`, `team[3-4]`, `others` (computed from the other businesses, never hand-typed).
Hardcoded copy to move to CMS fields: hero h1 and lead and button labels, every section eyebrow/h2/lead, flagship headline block (eyebrow, h3, lead, bars heading and hint), map h2 suffix and lead, the CTA band, estimator copy, `.ototal` figures (193 kW, site counts, "13 malls, towers and showrooms"), the Energy "49 refugee villages" map stat.

**Energy specifics:** 5 services (solar, build, assess, iso, hydro), 3 own sites (Naguman 121 kW Hybrid, Chamkani 48 kW "42 kW on-grid + 6 kW hybrid", Florid Kalam 24 kW Hybrid), 28 map districts, 8 journey items, 5 SDGs (7, 13, 10, 9, 12), team Engr Farhan Khattak (head), Engr Safi Ullah, "Abid". Bug: the services panel is empty on load; select the first service by default. "Show on the map" sets the map filter to that service.
**MEP specifics:** 5 services (hvac, plumb, fire, elec, gas), 6 gallery photos (all web-sourced: need licences), 19 map entries (17 districts + `abroad-sa` Saudi Arabia, `abroad-om` Oman; `abroad*` have no shape: list them under "Outside Pakistan"), 6 journey items (2017 to 2024), 4 SDGs (6, 11, 9, 7), team Engr M Sohail (head), Engr Illyas, Ms Mansia Khan. Flagship bar chart counts hospitals by country (12 + 4 + 1 = 17). Counters must accept comma-formatted values.
**O&M specifics:** 6 services (gen, pump, fuel, lift, door, elec), 6 gallery photos (two credited "via SkyscraperCity" and "via Pinterest": need clearing), 33 stations, 3 depots (Karkhano "Hayatabad depot", Dabgari Gardens "Dabgari depot", Chamkani "Chamkani depot"), 4 SDGs (11, 9, 8, 13), team Engr Tanzeel Khattak (head), Asim Sohail (BRT Control Centre rep), Engr Saad Ashad, Engr Sohail Khan. Contracts: generators/pumps/fuel (won Nov 2020, renewed June 2026), platform screen doors (May 2026), lifts and escalators (June 2026), each five years. Story: switch 2020/2026 shows "1 of 3" vs "3 of 3" cogs. Journey: 6 stops from Aug 2020 BRT opens to Jun 2026 all three contracts; bus animates along the road. BRT figures only as in the global rules; the hero lead must state "through the end of 2024".
**Gantt:** rows from decimal years (axis 2020 to 2031.5). Compute axis tick positions from the real scale and the "today" marker from the current date (prototype hardcoded 2026.95 and spaced labels evenly, so 2023 and 2031 are misplaced).
**Route map:** schematic, not geographic. Desktop: horizontal line, stations evenly spaced (x = 40 + k*1120/32), labels rotated -50 degrees, depot squares below; mobile (700px and below): vertical line, reversed (east at top). Prototype clicks only toggle a colour and show nothing. Rebuild: each station is a focusable control (arrow keys move along the line); selecting a station shows its name, position number, depot if any, and nearest facts in a panel; legend (Station, End/depot station, Depot, "Schematic, not to scale"). Verify the 33 station names with TransPeshawar's official list.

**Orbit (hero):** buttons at radius 37.5% starting at the top, needle, caption with "Explore this service" link that selects the service and scrolls to Services. Autoplay needs pause and must not announce through a live region every tick. On focus or hover, point to that service.
**Services tabs:** proper ARIA tabs: roving tabindex, arrows, Home/End, `aria-controls`, panel `aria-labelledby`, no live region on the panel.
**Stepper:** same tab pattern; progress bar `80*i/(n-1)%`; vertical stack at 800px and below.
**Flagship bars:** buttons with `aria-pressed`, width = value/max; values animate once on view.
**Carousel/gallery:** previous/next, counter, keyboard arrows, swipe; credit badge text 14px minimum.
**Journey track:** scroll-snap, arrow buttons disabled at ends, keyboard arrows.

**Solar estimator (Energy), exact behaviour to keep:**
- Constants (move to a CMS global so editors can change them): `YIELD = 1450` kWh per kW per year, `PANEL = 0.585` kW, `AREA = 5.5` m² per kW, `CO2 = 1.115` t per kW per year, `TREE = 0.022` t per tree per year.
- Presets (monthly kWh): Home 450, School 2,500, Office 4,000, Clinic 6,000 (default), Hospital 30,000, Factory 50,000. Cover: Half 0.5, Most 0.75 (default), All 1.
- Range 200 to 60,000 step 100; number input accepts 50 to 500,000.
- `u = clamp(number(u) || 0, 50, 500000)`; `kw = u*12*cov/1450`; `panels = ceil(kw/0.585)`; area `kw*5.5` rounded; generation `kw*1450` kWh a year; CO2 `kw*1.115` t (one decimal under 10, else rounded, with thousands separators); trees `round(kw*1.115/0.022)`; share `cov*100%`. kW shows one decimal under 10, else rounded with separators. Panel picture shows `min(panels,60)` tiles plus "+ N more".
- Worked examples that must pass as tests: Clinic at 75% gives 37.2 kW (displayed "37"), 64 panels, 205 m², 54,000 kWh, 42 t, 1,887 trees. Home 450 kWh at 75%: 2.8 kW, 5 panels, 15 m², 4,050 kWh, 3.1 t, 141 trees. 500,000 kWh at 100%: 4,138 kW, 7,074 panels, CO2 "4,614" t.
- Fixes: the number field shows the clamped value or a visible validation message for empty, 0, negative, text and over-range input; preset highlight clears when the value is changed manually; focus outline restored; live region announces the result only on commit (blur or change), not on every slider tick; CTA "Request a site assessment" goes to the enquiry form with the estimate prefilled in the message; note text uses the editable yield ("Based on about 1,450 kWh a year per kW in Khyber Pakhtunkhwa"); labels associated with both inputs.

## F. Maps

**Pakistan district map** (About outreach, Energy and MEP "where we work"). Data: `pakistan-districts.json` is a flat array of 144 `{id,name,p,cx,cy,d}` (not GeoJSON); paths are already projected into viewBox `27 28 1628 1544`, so no runtime projection or fetch is needed (import it server-side, pass to the component). Provinces: kp 37, pj 36, bl 30, sd 23, ajk 10, gb 7, ict 1. Some names are misspelled or odd (`ghanhce`, `haranai`, `sudhnati`, `nankana-sahab`) and some KP entries are sub-divisions: clean the names in the `districts` collection.
Rendering: all district paths with a thick national-outline border layer, then per-district paths; "hit" districts (have sites) filled light orange, selected/filtered ones solid orange, non-matching dimmed; pins at the last district's centroid with manual nudges (Chaman and Qilla Abdullah share a district: offsets -30,-10 and +12,+14); label font and pin radius scale with `k = 1628/clientWidth`; labels only for major areas.
Interaction to implement: hover tooltip (and focus tooltip, plus touch tap), click/Enter/Space on pins and hit districts selects, chips filter by province (About) or by work type (Energy, MEP) with counts computed (not hardcoded 25/28/17), a **reset/deselect** control, info panel listing the matching locations as buttons, legend, province summaries and location highlights shown (the prototype stored them but never displayed). Pins and districts must be reachable by keyboard; replace `role="img"` on the SVG with a labelled group and give the location list as the accessible equivalent. Add an AJK chip if any location is in AJK. If a district id is missing from the JSON, skip with a build-time error, not a runtime crash.
Data: `LOC` (25 areas: 12 KP, 9 Balochistan, 1 each Gilgit-Baltistan, Islamabad, Punjab, Sindh) with district ids and highlights (Peshawar has 4 highlights, Kalam 2, Karachi 1, Quetta 1, Chaman 1); `PROV` (6 entries with summaries). Energy `sites` (28) and MEP `sites` (19) carry per-site item lists and type keys.

## G. Team (`team.html`)

Sections: hero ("Every gear in the machine." three figures, crowd of 10 gear avatars) → Leadership (2 large flip cards: Director Engr Ghulam Mustafa, CEO Engr Taimur Ahmad; 8 head cards) → Organogram → Everyone at CEMS (dot map) → Join us CTA (links to Careers).
`UNITS` (8): energy (head Engr Farhan Khattak; team Engr Safi Ullah, Abid), mep (head "Sohail"; 10 staff), om (head Engr Tanzeel Khattak; team Engr Saad Ashad, Engr Sohail Khan, Asim Sohail; 250 staff), hospitality (head Hamza Khan; 15 staff), poultry (head Dr Inam; 30 staff), bd (Business Development & Marketing, head Muhammad Umer Khan; Umaima Iftikhar, Fatima Mustafa), sys (Systems & Automations, head Noor Ul Huda; Asim Safeer, Umaima Iftikhar, Fatima Mustafa), fin (Finance & Accounts, head "Obaid"; 2 staff). Two people belong to two units: model people as their own collection with many-to-many units. Unit size = 1 + named members + staff; total 325 (computed; reconcile with D7).
Flip cards: toggle `aria-pressed`, rotateY 0.6s; the hidden face must not be in the accessibility tree (use `inert`/`aria-hidden`), no headings inside buttons, text must not overflow the 2-column mobile cards (give the back face scroll or smaller type).
Organogram: DOM + SVG, no library. Wheel square (max 580px) with 8 unit buttons on a ring (radius 38 around (50,52)), CEO hub centre, Director pill above joined by a line, spokes as SVG lines, selected spoke highlighted. Detail panel: avatar, role, name, "N people in {unit}", named members, headcount box. Filter chips All / Businesses / Company-wide functions: dimmed units must be `aria-disabled` or removed from the tab order, and the chips should also update the panel. Initial state must be consistent: the prototype selects O&M in the organogram but CEO in the dot map. Add arrow-key navigation around the wheel. The hub's endless spin and the spoke flow must stop under reduced motion and have a pause or be removed. Dark mode: the Director/CEO dot colour `#1E1E1E` vanishes on the dark panel.
Dot map: one dot per person (325), 24 columns (18 at 520px and below); 9 leader buttons light up that leader's dots; shared people counted once. Caption text from the data; remove the unreachable `u === -2` branch; include the Director in the leader list.
Avatars: generated gear SVGs (12 teeth, 16 for leaders) with silhouette; if a person has a photo use it. Names on the hero crowd must be visible on touch (not hover-only).
Fixes: nav CTA says "Download profile" but opens the contact form: rename or provide the file; names to confirm (single-name staff, "Saad Ashad").

## H. Contact

Sections: hero (h1 "Let's talk about your project.", 3 quick cards: call, email, visit; follow links) → Enquiry form + sticky office card → Social cards (LinkedIn "@Creative Engineering & Management Services", Facebook, Instagram "@cems_2019") → Florid card → FAQ (6) → footer. There is no CTA band and no map embed: office card has a "Get directions" Google Maps link; keep it (no API key).
Form (see Phase 8): fields name*, organisation, email*, phone, business of interest (6 options: Energy, MEP, O&M, Florid Hotel Kalam, Poultry, Not sure; default Not sure), enquiry type (New project default, Partnership or frame agreement, Supply or purchase, Hotel booking, Careers, Something else), message* (min 5 characters), consent* (required). Per-option guidance text shown above the message (e.g. Energy "Tell us your location, the type of building and, for solar, your monthly electricity use in units (kWh)."). Choosing Florid sets the type to Hotel booking and shows the hotel phone/email guidance. Choosing "Careers" shows "paste a link to your CV or LinkedIn". Validation messages tied to fields with `aria-invalid` and `aria-describedby`; errors clear as the user fixes them.
The prototype's `BIZ.subj`, `BIZ.d`, `BIZ.logo`, `MAIL` are unused: `subj` becomes the email subject; routing address per business comes from the business record.
Remove dead code copied from other pages (logo marquee data, SDG and routing-panel CSS).

## I. Hospitality (`hospitality.html`)

Sections: hero (Florid Hotel, Kalam: "Where nature meets comfort"; buttons Find your room, Contact the hotel) → Story ("Why CEMS entered hospitality", Our aim) → What makes Florid different (6) → Find your stay (room selector) → Facilities (9) → Experiences (3 tabs) → Kalam places (8 cards + distances) → Solar power → Packages (4) → Reviews (4) → Team (Hamza Khan, Head of CEMS Hospitality) → Plan your visit → Other businesses.
- `ROOMS` (4): deluxe, standard, single hut, double hut. Fields: name, where, strap, description, 4 highlights, idealFor, suitableFor tags (standard: solo, couple, business; single: solo, couple; deluxe: solo, couple; double: family), photos (prototype assumes exactly 5 per room and 4 rooms: derive counts from data). Selector: "Who is travelling?" chips (all, solo, couple, family, business); rooms that don't match are dimmed (should be marked unavailable-for-filter but still selectable, or hidden: decide and keep consistent) and matching ones show "A good fit"; arrow keys through tabs with roving tabindex; gallery with previous/next, thumbnails, swipe (over 40px), counter, "View full size" lightbox with arrows, Escape, focus return, caption "Room · alt · n of N". Panel live region should not announce the entire panel.
- `FAC` (9): hot running water, room service, free Wi-Fi, breakfast included, room heaters, reliable power (own solar), lift, laundry, free parking. `DIFF` (6): 13 kanals of grounds, rooms and private huts, powered by the sun, spacious parking, views on every side, a space to meet. Icons by key.
- `EXP` (3): Dining (3 images), Conference hall (1 image), Gardens and bonfires (3 images); tabs need arrow keys.
- `KAL` (8): Ushu Forest, Mahodand Lake, Kooh Lake, Beshae Meadows, Swat River, Mankial, "Mastij" Lake (file is `mastuj`: fix spelling), River crossing; horizontal snap strip with arrows. `DIST` (8): Ushu Forest 3.9 km 12 min, Boyun 5.7/21, Matiltan 13.4/34, Utror 17.8/51, Kundol Lake 22.8/62, Shahi Bagh 33.6/86, Mahodand Lake 35.4/87, Gabral Valley 41/111. Bar width = km/maxKm. Time chips (any, 30, 60, 90 minutes) dim rows over the limit (prototype dims but keeps them: hide or mark clearly); format ≥60 minutes as "1 h 2 min"; footnote about approximate times. Cite the source of distances in the CMS.
- `PKG` (4): corporate retreats, tour operators, schools and universities, couples; each with 4 bullets. No prices in the prototype: do not invent any; add an optional "enquire" CTA that opens the enquiry form with the package prefilled.
- `REV` (4, quote + name; Syed Sarfaraz Ahmed, Colonel Mansoor, Colonel Ali Siddiq, Muhammad Abdullah): carousel with a visible pause, no autoplay under reduced motion, pauses on hover/focus and off-screen, no live announcement per tick; add date/source and written consent fields.
- Plan your visit: prototype is phone `tel:+923152006466`, `inquiries@floridhotels.com`, floridhotels.com, Google Maps link. Per spec D5 build a real enquiry form here (dates, guests, room type) feeding the enquiry pipeline, plus the link.
- Other-businesses cards must link to real pages (prototype uses `#top`); "See CEMS Energy" must go to Energy.
- Images: 42 files, 12.4 MB single-size JPEG; kalam-river-bridge 871 KB and kalam-ushu-forest 781 KB heaviest. Hero image gets priority; everything else lazy.

## J. Poultry (`poultry.html`)

Sections: hero (3-photo mosaic, caption "Five controlled sheds") → numbers strip → Approach (3 pillars) → Biosecurity (4 zones + "between every flock" 4 steps) → Controlled environment (6) → Farms (2) → Flock cycle (5) → Solar → Team → Other businesses → CTA (email and phone: also link to the enquiry form).
- Numbers strip (compute from farms where possible): 5 sheds, 2 farms, 128,000 birds per flock, 6 flocks a year, 768,000 birds a year, 169 kW solar. Checks: 102,000 + 26,000 = 128,000; x6 = 768,000 (612,000 + 156,000); 121 + 48 = 169 kW; share 79.7% / 20.3% computed from farm data (prototype hardcodes).
- `ZONES` (4): Farm gate, Farm grounds, Shed door, Inside the shed; each title, description, 4-5 tick bullets. Diagram: 4 absolutely positioned buttons that appear nested (insets 0; 13/9/9/9%; 27/18/18/18%; 41/27/27/27%); later DOM order sits on top. The prototype duplicates the control as a pill row: merge into one control set (8 tab stops now). Zone label must not wrap or clip at 320px.
- `ENV` (6): temperature, fresh air, humidity, light, feed, water. `CYC` (5): prepare, arrival and brooding (day 1), growing (weeks 1 to 5), to market (around day 40), clean and rest (about 3 weeks). `KW`: Naguman 121 kW, Chamkani 48 kW, total 169 kW; bar width = value/total (prototype hardcodes the divisor 169).
- `FARMS` (2): Naguman (4 sheds, 400 x 50 ft, 102,000 per flock, 6 flocks, 612,000 a year, 121 kW hybrid, since 2021) and Chamkani (1 shed, 26,000 per flock, 156,000 a year, 48 kW: 42 on-grid + 6 hybrid, since 2022).
- Team: Dr Inam (Head of CEMS Poultry, confirm full name), "About 30 people". Prototype gear-spin hover class is never applied.
- Dead code to drop: logo marquee, SDG styles. Escape CMS strings (prototype renders unescaped).

## K. Projects (`projects.html`)

Sections: hero (4 stats, portfolio panel) → Clients marquee → Case studies (5 tabs) → Explorer → Work orders and certificates (11) → Growth chart + region bars → Recognition CTA → CTA.
- `P` has 75 entries: 22 direct (Energy 16, O&M 3, Hospitality 1, Poultry 2) + 53 MEP. Fields: business, title, client, place, regions[], year (number or null), yearLabel, sector, scope, figure, flagship, sites list. 13 flagships (6 MEP). 48 have no year (45 MEP, 3 others); 43 MEP rows have neither year nor client. Sectors (12): Healthcare 17, Commercial 14, Hydropower 12, Residential 8, Humanitarian 6, Public buildings 5, Own operations 4, Transport 3, Health and education 2, Industry 2, Research and policy 1, Infrastructure 1. Regions: kp 60, bl 5, sa 5, multi 3, ict 3, gb 2, sd 1, om (Oman) 1; region key `om` clashes with the business key `om`: use distinct names.
- Duplicate titles: Gabral Kalam, Daral Khwar, Karora Hydropower Plant appear under Energy and MEP (D10). "Hospital in Turbat" is a generic title (confirm). Documents must relate to projects by id.
- Explorer: search on title, client, place, sector, scope, business name, sites (debounced 200 ms; also search region names and year labels); filters: business (multi), sector (multi), region (multi), year (single, from the chart), "with work order"; OR within a group, AND across groups; sort Featured (flagship first, then newest, no-year last), Newest, Oldest, A to Z; view Cards (3 columns, 2 at 1100px, 1 at 560px) and List (table at 900/560px hides columns); "Show 12 more" in both views (prototype list view shows everything); results count line with active filters; empty state with Clear; **URL query parameters for every control** (`?q=&biz=&sector=&region=&year=&sort=&view=&doc=1`), back/forward works, shareable. Cards are links (not buttons containing headings) to `/projects/[slug]`; the prototype drawer is replaced by the detail page (optional: intercept into a modal with a proper focus trap).
- Case studies (5): UNHCR solarisation (generated 92-tile SVG: 16 health + 76 schools, 5.2 MW, 5,800 t CO2), Peshawar BRT (only TransPeshawar named; 300M+, 3 of 3 contracts, 250 staff), King Khalid Airport (800 beds; 100+, 10,000+ TR, 17 hospitals), Hydropower (599 MW = 440 + 110 + 37 + 11.8; 4 plants in Energy, 8 total), Our hotel and farms (33 rooms and huts, 768,000, 193 kW). Tabs with arrow keys; each case gets its own page.
- Documents (11): UNHCR task orders 2025-001, 002, 003; Lalazar (Jinnah Medical, THQ Nowshera); Mascot (Cantonment Board Hospital); AFKAR (Dir Shopping Mall, WSSP workshop; certificates Hayatabad Medical Complex and Pirzada Hospital); Mimar (Arbab Niaz Stadium). Remove the prototype's `window.claude` download shim. Show file size and page count.
- Growth chart: years 2017 to 2026 stacked by business, bars are buttons with per-business accessible text; only 27 of 75 projects have a year, so show the caveat; region bars select a region (multi-select consistent with chips). Label years in 2 digits only when narrow, and update on resize.
- Hero claims ("100+ MEP projects", "3 countries") come from `stats`; "Ten years of growth, three countries" derived. Total `ptot` counts programmes as projects: show "projects and programmes".
- Links to fix: case "Visit {business}" and drawer "Visit {business}" (were `#top`), recognition CTA (was `#top`, goes to Home recognition), CTA "Start a project" (was `#footer`; goes to the enquiry form). Hotel-and-farms case filter must include Poultry.

## L. Enquiry pipeline (target)

Server action `submitEnquiry`: validate with zod (name 2+ chars, valid email, message 5+ chars, consent true, business in list, type in list, phone optional, honeypot empty, Turnstile token verified server-side with `https://challenges.cloudflare.com/turnstile/v0/siteverify`), rate limit (per IP and per email), store in `enquiries` (status, business, type, fields, consent timestamp, IP hash, user agent), send notification to the business inbox (reply-to the sender) and an auto-reply to the sender (from the verified domain, never from the sender's address), mark delivery result on the record, show a real success message (not "now email us"), and a real error state with retry if sending fails (the record is saved either way). Hotel enquiries add dates, guests and room type and route to `inquiries@floridhotels.com`. Careers applications go to a separate `applications` collection with CV (PDF, 5 MB max, type and size checked on the server, virus scan optional) and route to the HR address.

## M. Content integrity issues (carry into README decisions)

- Founding: Energy says "since 2019", MEP says "since 2017" and the About timeline starts 2017.
- USAID is listed as an Energy partner with no USAID project shown on that page.
- Naming drift: Hydro Power Plant vs Hydropower Plant; Mataltan vs Matiltan vs Gorkin-Matiltan; Mastij vs Mastuj. Daral Khwar "Bahrain" is a town in Swat (readers may think the country): add "Swat".
- Map labels replace official names (killa-abdullah shows "Chaman", kech "Turbat", chaghai "Chagai", killa-saifullah "Qilla Saifullah"): decide display names.
- BRT commuters wording: "300,000 to 345,000+" is the approved range but pages say "345K+", "345,000+" and "300,000+": use one phrase from `stats`.
- BRT story claims (tender in December 2025, May and June 2026 awards) need CEMS confirmation; "31,000 tonnes CO2 a year" needs a source.
- Saif Star Tower is a rendering; location is only "Bahria Town".
