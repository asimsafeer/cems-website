# Accessibility report (WCAG 2.2 AA)

## Automated, run in CI and locally
| Check | Where | Result (2026-12-20, local production build) |
|---|---|---|
| axe-core, WCAG 2.0/2.1/2.2 A and AA tags, light and dark, 12 templates incl. the 404 page, zero serious or critical | `tests/e2e/a11y-routes.e2e.spec.ts` | passes |
| Tab traversal: no keyboard trap, focused control never covered by the sticky header | `tests/e2e/keyboard.e2e.spec.ts` | passes |
| Interactive targets at least 24 by 24 CSS px at 390 px wide (SVG map pins and route stations measured by their hit area) | `tests/e2e/keyboard.e2e.spec.ts` | passes |
| Reflow at 320 px (400% zoom) without horizontal scroll; text-spacing override at 360 px | `tests/e2e/reflow.e2e.spec.ts` | passes |
| Forced colours and reduced motion smoke tests | `tests/e2e/reflow.e2e.spec.ts` | passes |
| Skip link and anchor targets not hidden by the sticky header | `tests/e2e/keyboard.e2e.spec.ts` | passes |

Fixed while building the checks: footer email and phone links below 24 px, buttons that pushed the page sideways on a narrow screen, the solar slider (16 px tall), map pins and route stations with small hit areas, the 404 page losing its title and language.

Run with `pnpm test:a11y` (needs a built site: `pnpm build`).

## Manual checklist (pending: needs a person)
Tester: ________________  Date: ____________

- [ ] Keyboard only: navigate with the dropdown menu, filter projects, open and close the lightbox, choose a room, use the estimator, send the contact and hotel forms.
- [ ] VoiceOver (Safari, macOS or iOS): menu, tabs, lightbox, district map, route map, Team organogram and flip cards, forms with errors.
- [ ] NVDA (Firefox or Chrome): the same list.
- [ ] 200% browser zoom and 400% at 320 px wide on a real phone.
- [ ] Windows forced colours (High Contrast) on Home, a business page and Contact.
- [ ] Text spacing bookmarklet on three pages.
- [ ] Colour contrast spot check in light and dark on the orange buttons and grey text.
- [ ] Reduced motion on at the operating-system level: carousels and counters stay still.

Record each result and any defect in the table below, then fix or defer in writing.

| Item | Result | Notes |
|---|---|---|
| | | |
