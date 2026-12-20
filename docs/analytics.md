# Analytics

Vercel Web Analytics (cookieless, no banner) plus five custom events. The events carry no personal data: `src/lib/analytics.ts` allows a fixed list of properties per event and only values that look like a slug or a host name (letters, digits, `.`, `-`, `_`). Names, emails, phone numbers and message text cannot pass. Tested in `tests/int/securityHeaders.int.spec.ts`.

| Event | Fired when | Properties |
|---|---|---|
| `enquiry_submitted` | the server accepted an enquiry (contact form or hotel form), once per result | `business` (energy, mep, om, hospitality, poultry, general), `type` (project, hotel, careers, ...) |
| `application_submitted` | a job application was accepted | none |
| `document_downloaded` | a visitor clicks a project document download link | `project` (the project slug) |
| `estimator_used` | the first change a visitor makes in the solar estimator | none |
| `outbound_click` | a click on a link to another site (floridhotels.com, social profiles) | `target` (host name only, no path or query) |

Nothing fires before the visitor acts, and no event includes form content. Events only run on the Vercel deployment (`VERCEL` is set), through `src/components/seo/AnalyticsEvents.tsx` (one delegated click listener) and the two forms and the estimator.

The Careers application form belongs to the unfinished part of Phase 8; when it lands, call `trackEvent('application_submitted')` on its success state the same way `ContactForm` does for enquiries.

The privacy notice describes this (see `scripts/lib/seedContact.ts` for the default wording).
