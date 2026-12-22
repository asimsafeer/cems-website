# Schema map: prototype arrays to CMS fields

Every array and tuple in `plan/appendix-data-inventory.md` sections B to K, the collection or global field that now holds it, and anything dropped on purpose. Positional tuples became named fields.

A test (`tests/int/schemaMap.int.spec.ts`) reads the **Target** column and fails if a named collection, global or field path does not exist in the Payload config, so this table cannot drift from the code. Target syntax: `c:<collection>/<field.path>` for a collection, `g:<global>/<field.path>` for a global.

## Home and About (sections D)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| `SLIDES` (3: image, title, caption) | Home | `g:home/slides` | Alt text comes from the Media record; the pause control is a front-end concern. |
| `BIZ` (index: name, logo, card image, description, link) | Home | `c:businesses/cardDescription`; `c:businesses/cardImage`; `c:businesses/logoLight`; `c:businesses/name` | One record per business; the link is derived from the slug. |
| In-numbers (4 hard-coded figures) | Home | `g:home/figures`; `g:stats/items` | Each row points at a stat key, so the figure is edited once. |
| Who we are copy and image | Home | `g:home/who`; `g:home/whoImage`; `g:home/whoLink` | |
| `VAL` home subset (4 values) | Home | `g:about/values` | One list for both pages (decision D8); `showOnHome` marks the four. |
| `FEAT` (4 featured items) | Home | `c:projects/featuredOnHome`; `c:projects/figure`; `c:projects/scope`; `c:projects/homeCard` | Featured items are real projects, not a separate list; `homeCard` keeps the card wording (label, headline, paragraph, small facts). |
| BRT spotlight (copy, 3 counters) | Home | `g:home/spotlight` | Counters are stat keys. |
| Ventures (Florid, Poultry cards) | Home | `c:businesses/cardImage`; `g:home/ventures` | |
| `REC` (9 recognitions) | Home | `c:recognitions/title`; `c:recognitions/image`; `c:recognitions/period`; `c:recognitions/issuer` | |
| `RF` (3 issuers) | Home | `c:issuers/label`; `c:issuers/key` | The filter counts are computed. |
| `LOGOS` (20) | Home, Projects | `c:clients/logo`; `c:clients/showInBanner`; `c:clients/wide` | Only clients with permission (`showInBanner`) appear. |
| `WORDMARKS` (9) | Home, Projects | `c:clients/wordmarkOnly` | |
| `SDGS` (10 goals) | Home | `c:sdgs/number`; `c:sdgs/name`; `c:sdgs/colour`; `c:sdgs/icon`; `c:sdgs/showOnHome` | |
| Section headings, CTA | Home | `g:home/businesses`; `g:home/projects`; `g:home/recognition`; `g:home/clients`; `g:home/sdgs`; `g:home/cta` | |
| `VAL` (5 values) | About | `g:about/values` | |
| `VICON` (5 value icons) | About | `g:about/values/icon` | Icon registry set `value`. |
| Vision and mission list (6) | About | `g:about/who/vision`; `g:about/who/mission` | |
| `BIZ` (about: 5 cards) | About | `c:businesses/aboutDescription` | |
| `MS` (7 milestones) | About | `c:milestones/year`; `c:milestones/sortYear`; `c:milestones/title`; `c:milestones/text`; `c:milestones/business`; `c:milestones/major`; `c:milestones/showOnAbout` | `showOnAbout` separates the 7 company milestones from the business journey items. |
| `LOC` (25 outreach areas) | About | `c:locations/name`; `c:locations/districts`; `c:locations/highlights`; `c:locations/province`; `c:locations/businesses`; `c:locations/outreach` | `outreach` marks the 25 places on the About map; Energy and MEP sites that are not in that list leave it off. |
| `PROV` (6 province summaries) | About | `g:about/provinces` | |
| `IMP` (8 impact figures) | About | `g:about/impact` | Each row has a stat key and the delivering business. |
| `SDG` (about: 10 with contribution) | About | `g:about/sdgContributions`; `g:about/defaultSdg` | |
| Hero figures (4) | About | `g:about/figures` | The location count is computed from `locations`. |
| Orbit (5 planets) | About | dropped | Derived from the businesses collection. |

## Business template: Energy, MEP, O&M (section E)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| `D.name`, `logo`, `accent` | Business | `c:businesses/name`; `c:businesses/logoLight`; `c:businesses/logoDark`; `c:businesses/accentColour` | |
| `heroFigs[4]` (value, suffix, label) | Business | `c:businesses/hero.figs` | |
| Hero heading, lead, buttons | Business | `c:businesses/hero.titleLine1`; `c:businesses/hero.titleLine2`; `c:businesses/hero.lead`; `c:businesses/hero.primaryButton`; `c:businesses/hero.secondaryButton` | |
| `intro`, `body[]` | Business | `c:businesses/overview.intro`; `c:businesses/overview.body` | |
| `partners[]` | Business | `c:businesses/overview.partners` | A client with a logo, or free text. |
| `serve[4]` (icon, title, text) | Business | `c:businesses/overview.serve` | Icon picked from the business's own icon set. |
| `services[5-6]` | Business | `c:businesses/services` | Icon, key, name, short, description, proof figure, delivers, examples. |
| `steps[5]` | Business | `c:businesses/steps` | Title, text, bullets, example. |
| `flag` (nums, bars, unit, decimals) | Business | `c:businesses/flag` | |
| `flagships[4]` | Business | `c:businesses/flagshipProjects`; `c:businesses/flagshipCards` | The cards are curated summaries (some cover several projects), so their wording is kept in `flagshipCards`, each linked to its main project. |
| `own[3]` (Energy own sites) | Energy | `c:businesses/ownSites` | |
| `gallery[6]` (MEP, O&M) | MEP, O&M | `c:businesses/gallery` | The credit and rights come from the Media record. |
| `types{}` (map filter types) | Energy, MEP | `c:businesses/map.types` | |
| `sites[]` (28 Energy, 19 MEP) | Energy, MEP | `c:businesses/map.sites`; `c:locations/abroad` | Places outside Pakistan are locations with no district. |
| `provs` | Energy, MEP | dropped | Derived from `locations.province`. |
| `journey[6-8]` | Business | `c:businesses/journey`; `c:milestones/business`; `c:milestones/tag` | Relationship to milestones tagged with the business. |
| `impact[4]` | Business | `c:businesses/impact` | |
| `sdg[4-5]` | Business | `c:businesses/sdgs` | |
| `team[3-4]` | Business | `c:businesses/head`; `c:businesses/team`; `c:people/bio` | The one-line description of each person is `people.bio`. |
| `others` | Business | dropped | Computed from the other businesses, never typed. |
| Own-sites and gallery totals row (`.ototal`, written in the page script; O&M `total`) | Business | `c:businesses/mediaTotals` | Phase 5. Energy's 193 kW and 3 sites are computed from `ownSites`; BRT figures point at `stats` by key. |
| BRT figures typed on the page (hero, flagship numbers, impact) | O&M | `c:businesses/hero.figs`; `c:businesses/flag.nums`; `c:businesses/impact` | Phase 5: each row may carry a `stat` key; the number then comes from `g:stats/items` and only the caption is kept. |
| Energy map extra figure ("49 refugee villages", typed in the page script) | Energy | `c:businesses/map.extraStats` | Districts, provinces and places abroad are counted, not stored. |
| Gantt bar text and per-row points | O&M | `c:businesses/om.gantt` | Phase 5: `barText` and `points` (the old import joined the points into `scope`). |
| O&M gallery "what we do" list | O&M | `c:businesses/gallery` | Phase 5: `points`. |
| O&M story section heading | O&M | `c:businesses/copy.story` | The journey road uses `copy.journey`, the Gantt uses `copy.flagship`, the route map uses `copy.map`. |
| Section eyebrows, headings, leads | Business | `c:businesses/copy.overview`; `c:businesses/copy.services`; `c:businesses/copy.approach`; `c:businesses/copy.flagship`; `c:businesses/copy.media`; `c:businesses/copy.map`; `c:businesses/copy.journey`; `c:businesses/copy.impact`; `c:businesses/copy.team`; `c:businesses/copy.others` | |
| CTA band | Business | `c:businesses/cta` | |
| Estimator copy | Energy | `c:businesses/estimator` | |
| Estimator constants (`YIELD`, `PANEL`, `AREA`, `CO2`, `TREE`) | Energy | `g:solar-estimator/yieldKwhPerKwYear`; `g:solar-estimator/panelKw`; `g:solar-estimator/areaM2PerKw`; `g:solar-estimator/co2TonnesPerKwYear`; `g:solar-estimator/treeTonnesPerYear` | |
| Estimator presets, covers, ranges, note | Energy | `g:solar-estimator/presets`; `g:solar-estimator/covers`; `g:solar-estimator/sliderMin`; `g:solar-estimator/sliderMax`; `g:solar-estimator/sliderStep`; `g:solar-estimator/inputMin`; `g:solar-estimator/inputMax`; `g:solar-estimator/noteText` | |
| O&M contracts | O&M | `c:businesses/om.contracts` | |
| O&M story by year | O&M | `c:businesses/om.story` | |
| Gantt rows (decimal years) | O&M | `c:businesses/om.gantt` | Real dates; the axis and "today" marker are computed. |
| 33 stations, depots | O&M | `c:businesses/om.stations` | Order is the route order; a depot is a name on an end station. |
| Route facts | O&M | `c:businesses/om.routeFacts`; `c:businesses/om.routeInfo` | `routeInfo` is the panel shown before a station is picked. |
| Journey road (6 stops) | O&M | `c:businesses/journey`; `c:milestones/contractsHeld` | The stops are milestones; `contractsHeld` is the 0 to 3 count shown on the road. |
| Orbit (5-6 planets) | Business | dropped | Derived from `services`. |

## Maps (section F)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| `pakistan-districts.json` (144 entries `id,name,p,cx,cy,d`) | Maps | `c:districts/code`; `c:districts/name`; `c:districts/province`; `c:districts/centroidX`; `c:districts/centroidY`; `c:districts/path` | `p` becomes `province`, `cx`/`cy` become `centroidX`/`centroidY`. |
| `abroad-sa`, `abroad-om` | MEP map | `c:locations/abroad`; `c:locations/country` | |

## Team (section G)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| `UNITS` (8) | Team | `c:units/name`; `c:units/shortName`; `c:units/slug`; `c:units/group`; `c:units/accentColour`; `c:units/description`; `c:units/head`; `c:units/headTitle`; `c:units/staffCount`; `c:units/staffLabel`; `c:units/business` | |
| `DIR`, `CEO` | Team | `c:people/name`; `c:people/title`; `g:team-page/director`; `g:team-page/ceo` | |
| Unit members (`team[]`) | Team | `c:people/units`; `c:people/isLeader` | A person can belong to two units and is counted once. |
| Hero figures and copy | Team | `g:team-page/hero`; `g:team-page/figures` | |
| Gear avatars, crowd, dot map | Team | dropped | Generated from people and units at render time. |

## Contact (section H)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| `BIZ` (contact), `WHY` guidance | Contact | `g:contact-page/guidance` | Per-business guidance text. |
| `BIZ.subj`, `BIZ.d`, `BIZ.logo`, `MAIL` | Contact | `c:businesses/contactEmail` | Only the routing address is kept; the rest was unused. |
| `SOCIAL` (3) | Contact, footer | `g:site-settings/socials`; `g:contact-page/socialCards` | LinkedIn, Facebook, Instagram only. The links are in settings; the cards hold the handle and one line each. |
| FAQ (6) | Contact | `c:faqs/question`; `c:faqs/answer`; `c:faqs/page` | |
| Enquiry form fields | Contact | `c:enquiries/name`; `c:enquiries/organisation`; `c:enquiries/email`; `c:enquiries/phone`; `c:enquiries/business`; `c:enquiries/type`; `c:enquiries/message`; `c:enquiries/consent` | Written by the server action only. |
| Hours, WhatsApp, directions | Contact | `g:site-settings/officeHours`; `g:site-settings/whatsapp`; `g:site-settings/directionsUrl` | Optional until CEMS supplies them. |

## Hospitality (section I)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| `ROOMS` (4) | Hotel | `c:rooms/name`; `c:rooms/slug`; `c:rooms/location`; `c:rooms/strap`; `c:rooms/description`; `c:rooms/highlights`; `c:rooms/idealFor`; `c:rooms/suitableFor`; `c:rooms/photos`; `c:rooms/count` | Any number of photos. |
| `FAC` (9) | Hotel | `c:facilities/name`; `c:facilities/caption`; `c:facilities/icon` | |
| `DIFF` (6) | Hotel | `c:differentiators/title`; `c:differentiators/text`; `c:differentiators/icon` | |
| `EXP` (3) | Hotel | `c:experiences/name`; `c:experiences/heading`; `c:experiences/description`; `c:experiences/points`; `c:experiences/images` | |
| `KAL` (8) | Hotel | `c:kalam-places/name`; `c:kalam-places/image`; `c:kalam-places/description` | |
| `DIST` (8) | Hotel | `c:kalam-distances/place`; `c:kalam-distances/km`; `c:kalam-distances/minutes` | |
| Distance source and footnote | Hotel | `c:businesses/hotel.distanceSource`; `c:businesses/hotel.distanceNote` | |
| `PKG` (4) | Hotel | `c:packages/name`; `c:packages/summary`; `c:packages/bullets`; `c:packages/enquire`; `c:packages/icon` | No prices. |
| `REV` (4) | Hotel | `c:reviews/quote`; `c:reviews/name`; `c:reviews/role`; `c:reviews/reviewDate`; `c:reviews/source`; `c:reviews/consentGiven` | |
| Story, aim, solar, plan your visit | Hotel | `c:businesses/hotel.story`; `c:businesses/hotel.aim`; `c:businesses/hotel.solarText`; `c:businesses/hotel.visitIntro`; `c:businesses/hotel.mapsUrl`; `c:businesses/hotel.address`; `c:businesses/hotel.included` | |
| Section headings, leads and extra paragraphs | Hotel, Poultry | `c:businesses/sections` | One row per section, keyed by the prototype's section id. |
| Hotel contact (phone, email, site) | Footer, Hotel | `g:site-settings/florid` | |

## Poultry (section J)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| `ZONES` (4) | Poultry | `c:biosecurity-zones/name`; `c:biosecurity-zones/heading`; `c:biosecurity-zones/description`; `c:biosecurity-zones/checks` | |
| "Between every flock" (4 steps) | Poultry | `c:businesses/farm.betweenFlocks` | |
| Approach pillars (3) | Poultry | `c:businesses/farm.pillars` | |
| `ENV` (6) | Poultry | `c:environment-items/title`; `c:environment-items/text`; `c:environment-items/icon` | |
| `CYC` (5) | Poultry | `c:cycle-steps/title`; `c:cycle-steps/timing`; `c:cycle-steps/text` | |
| `FARMS` (2) | Poultry | `c:farms/name`; `c:farms/image`; `c:farms/tag`; `c:farms/place`; `c:farms/sheds`; `c:farms/shedSizeFt`; `c:farms/birdsPerFlock`; `c:farms/flocksPerYear`; `c:farms/solarKw`; `c:farms/solarNote`; `c:farms/since`; `c:farms/description` | |
| `KW` (solar split) | Poultry | dropped | Computed from `farms.solarKw`. |
| Numbers strip (sheds, birds, kW) | Poultry | dropped | Computed from `farms`. |
| Team line ("About 30 people") | Poultry | `c:businesses/farm.teamNote` | |

## Projects (section K)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| `P` (75 projects) | Projects | `c:projects/title`; `c:projects/slug`; `c:projects/businesses`; `c:projects/client`; `c:projects/place`; `c:projects/regions`; `c:projects/year`; `c:projects/yearLabel`; `c:projects/sector`; `c:projects/scope`; `c:projects/figure`; `c:projects/flagship`; `c:projects/featuredOnHome`; `c:projects/programme`; `c:projects/sites`; `c:projects/photos` | Region `om` (Oman) became `oman`; duplicate hydropower plants are one record with two business tags (D10). |
| `MEP` (53 rows) | Projects | `c:projects/businesses` | Same collection, tagged MEP. |
| `CASES` (5) | Projects | `c:case-studies/title`; `c:case-studies/slug`; `c:case-studies/business`; `c:case-studies/tabLabel`; `c:case-studies/image`; `c:case-studies/facts`; `c:case-studies/intro`; `c:case-studies/figures`; `c:case-studies/stages`; `c:case-studies/relatedProject` | |
| `DOCS` (11) | Projects | `c:documents/title`; `c:documents/project`; `c:documents/type`; `c:documents/issuer`; `c:documents/issuedMonth`; `c:documents/pageCount`; `c:documents/redactionChecked` | Linked to a project by record, never by title. |
| Hero stats, portfolio panel | Projects | `g:projects-page/figures`; `g:stats/items` | |
| Section headings, growth caveat, CTA | Projects | `g:projects-page/clients`; `g:projects-page/caseStudies`; `g:projects-page/explorer`; `g:projects-page/documents`; `g:projects-page/growth`; `g:projects-page/growthCaveat`; `g:projects-page/recognition`; `g:projects-page/cta` | |
| Sectors (12), regions (8) | Projects | `c:projects/sector`; `c:projects/regions` | Fixed option lists. |

## Shell (section B)

| Prototype array | Page | Target | Notes |
| --- | --- | --- | --- |
| Nav links, Businesses dropdown, CTA, footer links | Every page | `g:navigation/leadingLinks`; `g:navigation/businessMenu`; `g:navigation/trailingLinks`; `g:navigation/cta`; `g:navigation/footerCompanyLinks` | Built in Phase 1. |
| Address, phone, email, socials, hotel contact | Footer | `g:site-settings/addressLines`; `g:site-settings/phoneDisplay`; `g:site-settings/email`; `g:site-settings/socials`; `g:site-settings/florid` | Built in Phase 1. |

## New in the CMS (not in the prototype)

| What | Target | Notes |
| --- | --- | --- |
| Jobs and careers | `c:jobs/title`; `c:jobs/open`; `g:careers-page/hero`; `c:applications/cv` | CV file storage is decided in Phase 8: only a reference is held here. |
| Enquiry delivery and spam checks | `c:enquiries/notification`; `c:enquiries/autoReply`; `c:enquiries/source` | The two statuses are separate; the sender's address is stored only as a one-way hash. |
| Privacy notice | `g:privacy-page/body` | |
| Old `.html` URLs | `c:redirects/from` | Plugin collection, admin only; filled in Phase 3. |
| Figures with source notes | `g:stats/items` | Each has a value, display text, source and a "waiting for CEMS" flag. |
