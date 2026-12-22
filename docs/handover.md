# Handover pack

Fill the blanks before go-live. Anything with a blank is a decision or a fact only CEMS or the developer holds.

## What is delivered
- The code (GitHub repository) and this documentation: `README.md`, `docs/runbook.md`, `docs/production-config.md`, `docs/security.md`, `docs/analytics.md`, `docs/accessibility-report.md`, `docs/editor-guide.md` and `docs/editor-walkthrough.md`, `docs/launch-checklist.md`, `docs/email-delivery-test.md`, `docs/resilience-tests.md`.
- The implementation plan and decisions log (`plan/`, archived at the tag `launch`), and `docs/decisions-phase9-10.md`.
- The 10 to 15 minute editor screen recording: ____________________ (link).

## Accounts and ownership
| Service | Used for | Owner (account holder) | Billing contact | Renewal / plan | Notes |
|---|---|---|---|---|---|
| Vercel (Pro) | hosting, deployments, analytics | | | monthly | team owner should be a CEMS person, developer as member |
| Neon | database | | | | point-in-time history window depends on the plan |
| Cloudflare | R2 media bucket, Turnstile, DNS if used | | | | |
| Resend | email sending | | | free tier 100/day, upgrade if the volume grows | |
| GitHub | code | | | | |
| Domain registrar (cemsglobal.org) | domain | | | domain renewal date: | |
| Google (Search Console, Business profile) | search | | | | |
| Uptime monitor | alerts | | | | |

## Costs (to confirm against the real bills)
| Item | Cost | Period |
|---|---|---|
| Vercel Pro | about $20 per member | month |
| Neon (Launch or Free) | $0 to about $19 | month |
| Cloudflare R2 | free within 10 GB, no egress fees | month |
| Resend | $0 (3,000 a month) | month |
| Domain | | year |

## Support window
30 days after go-live: bug fixes at no charge, answered within ____ working days. Report with the bug template (`.github/ISSUE_TEMPLATE/bug_report.md`, or email the same questions: page, what you expected, what happened, device and browser, a screenshot). New features (Urdu translation, booking engine, staff login, a WhatsApp button until a number exists) are version 2 and quoted separately.

## Open items (CEMS)
Copied from `plan/README.md` section 5; each is resolved or deferred in writing in `docs/launch-checklist.md`.
