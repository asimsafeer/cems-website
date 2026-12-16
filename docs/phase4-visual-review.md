# Home and About against the prototype: differences

Compared with the real imported content (database `cems_final`) at 360, 768, 1280 and 1920 px, light and dark, against the prototype in `site/`. Sizes, spacing, colours and section order match. What differs, and why:

| Where | Prototype | Now | Why |
| --- | --- | --- | --- |
| Hero (Home) | No controls | Previous, next and a pause button next to the dots; dots are 28 px tall hit areas | WCAG 2.2.2 and target size |
| Hero (Home) | Dot click stopped autoplay for good | Autoplay resumes when hover or focus ends; only the visitor's own pause is permanent | Bug fix |
| Section headings (Home) | Heading with the intro paragraph underneath | Heading left, intro right (the shared `SectionHead`, as on About) | One section layout across the site (Phase 1 decision) |
| Figure suffix colour | Brand orange on white | Text orange `#b3520b` on light backgrounds, brand orange on dark | Brand orange on white is 3:1, below AA |
| Values (Home) | Four values with their own blurbs, order Integrity, Innovation, Excellence, Sustainability | The four ticked values of the one list, in list order, with the About wording | Decision D8 (one list). Pending CEMS |
| Values (About) | Five cards, proof line stored but not shown | Six cards (Innovation added), proof line shown; Innovation has no proof line and a placeholder icon | D8; proof line shown as planned |
| Ventures (Home) | Florid's own logo on the hotel card | The CEMS Hospitality logo from the business record | The card takes its logo from the business record; a Florid logo needs its own media field |
| Selected projects (Home) | Fourth card has a photo | Text-only card | The photo needs clearing, so the published version leaves it out (decision D13) |
| Clients | Marquee of 29 logos and names | No section on the live site until CEMS allows logos | Decision D20: every client is imported with the banner off |
| Marquee | Edge fades coloured white, always | Fades follow the surface colour; the fade is a gradient, not a mask | Dark mode fix; a mask on moving content cost the browser seconds of blocking time |
| Marquee | Rows of 15 and 14 | Rows differ by at most one, and each row repeats to fill the width | An odd total cannot be split evenly without repeating a client |
| Orbit | Stops for good on first hover | Pauses while hovered or focused, resumes after; visible pause button; no autoplay with reduced motion | WCAG 2.2.2 |
| Map | Pins reachable one by one; notes and summaries never shown; fixed highlight colour | One keyboard group for the pins (arrows, Enter), location list as the accessible equivalent, highlights and province summaries shown, tooltip on hover, focus and tap, dark-mode highlight colour | Appendix F |
| Milestone labels | Business name above each milestone | Same (from the milestone's business) | |
| About sub-nav | Never highlighted the current section | Scroll-spy, sticky under the header | Prototype omission |
| About hero figures | "300+ people", "25" typed | Headcount figure (320+), areas counted from Locations | Decision D7; computed figures |
| SDG tiles | Unselected tiles at 55% opacity | Full contrast, selected tile outlined | AA contrast |
| Recognition cards | Plain buttons with a heading-like title | Buttons whose name is their visible text; no headings inside | Accessibility |

Not compared pixel for pixel: the live Home has no client marquee, so that band is only verified with test content.
