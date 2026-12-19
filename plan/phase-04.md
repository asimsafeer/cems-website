# Phase 4: Home and About

**Goal:** the two flagship pages, fully CMS-driven, with every interaction rebuilt accessibly. Also the shared pieces they introduce: recognition lightbox, client marquee, SDG blocks, Pakistan district map and the orbit.

**Prerequisites:** Phases 1 to 3. Read `appendix-data-inventory.md` sections D and F.

## Tasks

### Home (`/`)
1. **Hero slider** (from `home` global slides): full-bleed crossfaded images, eyebrow, h1 ("We design it, build it and *keep it running.*"), lead, two buttons, bottom bar with caption and dots, previous/next and a visible pause/play. Autoplay 6 s; pauses off-screen, when the tab is hidden, on hover/focus, and never starts under reduced motion. First image `priority`, others lazy. Alt text per slide from the CMS. Caption announces only when the user changes slides.
2. **Five businesses** from `businesses` (order field): cards with 4:3 image, 56px logo tile, description, "Explore →" linking to the business page; grid 5 → 3 → 2 (last card full width at 600px and below). Reveal on scroll without hiding content when JS is off.
3. **CEMS in numbers** from `stats` (four chosen stats; editors pick which). Counters.
4. **Who we are**: image, copy, values list (the single values collection, per D8), link to About.
5. **Selected projects**: `projects` where `featuredOnHome`, rendered in the `stat` or `image` variant, each linking to `/projects/[slug]`. Those detail routes are built in Phase 7, so the link crawler skips `/projects/*` and `/case-studies/*` targets until Phase 7; Phase 7 re-runs it over every page built so far (see its acceptance list). Never point these cards at `#`, `/projects` or a placeholder in the meantime. "View all projects" link.
6. **BRT spotlight** with three counters from `stats` (300M+ through the end of 2024, 345,000+ commuters on a busy day expressed with the approved range wording, 250 staff), link to O&M.
7. **Own ventures**: Florid and Poultry cards from the business records.
8. **Recognition**: filter pills (All plus one per issuer with counts computed), card grid (3/2/1 columns), cards are buttons without headings inside (title in an `aria-label` or visually styled non-heading text), lightbox per Phase 1 spec navigating within the filtered list.
9. **Clients marquee**: from `clients` where `showInBanner`; two rows with equal item counts; wide logos flagged in data; if fewer than 6 clients show a static wrapped grid instead of a marquee.
10. **SDGs**: from `sdgs` used by the company (flag), icon grid with accessible names.
11. **CTA band**: from `home` global, with the phone number from `site-settings`.

### About (`/about`)
12. **Hero** with breadcrumb (real links), h1, lead, four figures from `stats` (include decimals), and the **orbit**: five planets from `businesses`, needle, links to `#biz-{slug}`. Autoplay 3 s with visible pause, pauses off-screen and when hidden, responds to focus as well as hover, off under reduced motion; caption not a live region.
13. **Who we are**: vision, mission list from the CMS (6 items), copy paragraphs.
14. **Values**: 5 cards from the values collection with the proof line shown (prototype stored it and dropped it, so show it or remove the field; recommended: show).
15. **Businesses**: cards with `id="biz-{slug}"`, `:target` highlight, "Explore →".
16. **Journey timeline**: `milestones` (company-level), horizontal snap track, arrow buttons disabled at the ends, arrow keys, `tabindex` and label.
17. **Outreach map**: the district map component from appendix F (build `DistrictMap` as a reusable component used again in Phase 5): server-loaded districts, province chips with computed counts including All, location list buttons, reset/deselect, legend, info panel with summary and highlights, tooltip on hover and focus and tap, keyboard operable pins, labelled group instead of `role="img"`.
18. **Impact**: 8 figures from `stats`/`impact` (business tag shown), SDG selector with default Goal 7, contribution text and delivering business logo; unselected tiles keep AA contrast.
19. **CTA band**, **SubNav** with scroll-spy (the prototype forgot it).
20. **SEO**: per-page title, description, OG image from the page globals (full SEO pass in Phase 9; fields and `generateMetadata` exist now).

## Files touched
`src/app/(frontend)/page.tsx`, `src/app/(frontend)/about/page.tsx`, `src/components/home/*`, `src/components/about/*`, `src/components/map/DistrictMap.tsx`, `src/components/ui/Orbit.tsx`, tests.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] Visual match to the prototype Home and About at 360, 768, 1280, 1920 px, light and dark (reviewed screenshots; differences listed and justified, e.g. fixed bugs).
- [ ] Every text, image, number, link and list on both pages comes from the CMS (test: change each in the admin and see it live; `pnpm check:content` finds no hardcoded copy in these page files other than UI labels like "Explore →").
- [ ] Hero slider and orbit: pause control works with mouse and keyboard; autoplay absent under reduced motion; no announcements per tick; slides, dots and arrows keyboard-operable; 1-slide configuration shows no controls; 0 slides shows nothing broken.
- [ ] Recognition: filter counts match data; lightbox has focus trap, inert background, scroll lock, Escape, arrow navigation limited to the filtered list, focus returns to the opener; works with 0, 1 and many items.
- [ ] Marquee: pause control; duplicates hidden from screen readers (including text-only tiles); one static set under reduced motion; edge fade correct in dark mode; renders with 1 to 40 clients without gaps or double spacing.
- [ ] Map: every `LOC` district id renders; deselect works; province filter counts correct; tooltip never overflows the map container; pins reachable and operable by keyboard; works at 320 px (tap targets at least 24 CSS px, location list as the fallback); the data file is not fetched at runtime (no network request for the JSON).
- [ ] Counters show correct values without JS; decimals and thousand separators correct.
- [ ] The 25 areas figure, the 28/17 style counts and all totals are computed from data (change a record, the number changes).
- [ ] No horizontal overflow and no clipped text with 3x-length headings and descriptions; figures never overflow their cell at 320 px.
- [ ] Lighthouse mobile 90+ on `/` and `/about`; LCP under 2.5 s (hero image prioritised and sized correctly).
- [ ] Playwright covers: nav to each section, slider pause, filter, lightbox open/close/navigate, map select/deselect, SDG selector, timeline buttons.
- [ ] Zero console errors; axe zero serious or critical.

## Verification
`pnpm test:e2e`, manual keyboard-only pass, VoiceOver pass on the lightbox and map, Lighthouse on both routes.

## Out of scope
Project detail pages (Phase 7), the business pages (Phase 5), forms (Phase 8).
