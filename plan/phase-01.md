# Phase 1: Design system, site shell, shared components

**Goal:** the visual foundation and every reusable accessible component the pages need, built once, tested in isolation, with no page content yet.

**Prerequisites:** Phase 0 complete. Read `appendix-data-inventory.md` sections A and B.

## Tasks

1. **Tokens.** In Tailwind config and CSS variables: colours (charcoal, orange, orange-for-text, background, ink, mute, panel, line, land, map highlight, darker orange, dark greys as named steps), type scale, spacing (`.wrap` 1200px, section padding clamp), radii, shadows, z-index scale, one breakpoint set (1100, 1000, 800, 600, 520). Light and dark follow `prefers-color-scheme`; design every component in both and check contrast (WCAG AA). Define the marquee fade colour token.
2. **Fonts and logos.** Archivo 400/600/700/800 via `next/font/local` or `next/font/google` with `display: swap`, no third-party request at runtime. Business logos as optimised static assets with light and dark variants (Energy dark logo on light backgrounds).
3. **Shell.** Root layout, skip link, `<main id>`, header, Businesses dropdown, mobile menu, footer, sub-nav. All text and links come from the `site-settings` global and a `navigation` global (create minimal versions now; Phase 2 completes the model). Behaviour per appendix B: hover and click dropdown, Escape returns focus, arrow keys, outside click, focus trap in the open mobile menu, body scroll lock, `aria-current`, view-transition navigation. No link rewriting hack: every `href` is explicit.
4. **Section primitives.** `Band` (white, grey, dark, orange variants), `Wrap`, `SectionHead` (eyebrow, h2, lead; one layout), `Button` (primary, ghost, dark; hover, active, focus, disabled), `Pill`, `Card`, `Figure` (value + suffix + label, never wraps badly: use `tabular-nums`, allow wrapping at narrow widths instead of `nowrap`), `Eyebrow`, `Breadcrumb` (real `nav` with links), `CtaBand`.
5. **Accessible interaction components** (each with unit and e2e tests):
   - `Tabs` (roving tabindex, arrows, Home/End, `aria-controls`, `aria-labelledby`, vertical and horizontal, automatic activation optional).
   - `Dialog` / `Lightbox` (native `<dialog>` or equivalent: focus trap, inert background, scroll lock, `aria-labelledby`, Escape, backdrop close, focus return, prev/next and arrow keys).
   - `Carousel` (scroll-snap or controlled, prev/next disabled at the ends, keyboard arrows, optional autoplay with visible pause/play, pauses off-screen, on hover and focus and when the tab is hidden, off by default under reduced motion, no `aria-live` per tick).
   - `Counter` (counts up once at 50% visible; parses decimals and thousand separators; renders the final text server-side so no-JS and reduced motion show the real value).
   - `Reveal` (fade/lift once; content is visible without JS).
   - `Marquee` (two rows, equal item counts, duplicates `aria-hidden` including text-only items, pause button, pauses off-screen, shows one non-animated wrapped set under reduced motion).
   - `Accordion` (native `details/summary`, plus-icon rotation).
   - `SubNav` (labelled nav, scroll-spy, centres active pill, `aria-current`).
   - `BarChart` (value/max with guard for max = 0), `Gear` avatar SVG generator (12 and 16 teeth, unique ids via `useId`).
   - `VisuallyHidden`, `LiveRegion` (polite, announces on commit only).
6. **Responsive images.** `Media` component wrapping `next/image`: always passes width/height from the media record, `sizes` per use, `priority` only for the hero, blur placeholder optional, alt required (build-time error if missing unless explicitly marked decorative).
7. **Rich text.** Renderer for Payload Lexical content with the same typography, safe links, no raw HTML injection. All CMS strings are rendered as text or through this renderer (the prototype inserted unescaped strings with `innerHTML`).
8. **Storybook-style test page.** A hidden route `/_components` (not in sitemap, `noindex`, only enabled when `ENABLE_COMPONENT_LAB=1`) showing every component in light/dark and in its empty, 1-item, many-items, long-text states, used by Playwright and axe.
9. **Reduced motion** global rule plus per-component checks.
10. **Remove** the Phase 0 hello page dependencies that the shell replaces.

## Files touched
`tailwind.config.ts`, `src/app/(frontend)/layout.tsx`, `src/components/ui/*`, `src/components/shell/*`, `src/globals/SiteSettings.ts`, `src/globals/Navigation.ts`, `tests/*`.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] Header, dropdown, mobile menu and footer match the prototype at 360, 768, 1280 and 1920 px (side-by-side screenshots reviewed), in light and dark.
- [ ] Keyboard: Tab order is logical; Escape closes dropdown and menu and returns focus to its trigger; arrow keys work in the dropdown; the mobile menu traps focus and releases it on close; skip link works.
- [ ] Every component has tests for: empty, one item, many items, 3x-length text, narrow (320 px) and wide (1920 px) containers, RTL-neutral layout, reduced motion.
- [ ] axe: zero serious or critical violations on `/_components` in both colour schemes.
- [ ] `Carousel` and `Marquee` have a working pause control; autoplay stops under reduced motion; screen readers do not announce slide changes unless the user moves them.
- [ ] `Counter` shows the correct final value with JS disabled and with reduced motion; handles `5.2`, `300`, `345,000`, `86.5`, `0` and non-numeric input without NaN.
- [ ] `BarChart` and any percentage helper return 0, not NaN or Infinity, when the maximum or total is 0.
- [ ] `Media` refuses to render an image without alt text (build/test fails) and never causes layout shift (CLS measured 0 on the lab page).
- [ ] No horizontal scroll at 320 px on the lab page with all components rendered.
- [ ] Footer year is computed; footer and header values come from `site-settings` (changing them in the admin changes the site; test it).
- [ ] No inline hex colours remain outside the token file (lint rule or grep check).
- [ ] The lab route returns 404 in production.

## Verification
`pnpm test:int && pnpm test:e2e`, then manual keyboard and VoiceOver passes on `/_components`, plus a Lighthouse run on the lab page.

## Out of scope
Page content, CMS collections beyond the two small globals.
