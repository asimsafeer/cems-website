# CEMS website

Next.js 16 (App Router) + Payload CMS 3.96 in one app. Postgres on Neon, media on Cloudflare R2, email through Resend, spam protection with Cloudflare Turnstile, hosting on Vercel. The approved static prototype and the implementation plan are kept out of this repository (a local, git-ignored `reference/` folder is excluded from lint, typecheck and build).

Status: **Phase 2 in progress** (CMS data model; PRs 1 to 5 of 5: roles and access, integrity rules, all collections and globals, preview and revalidation, verification) on top of Phase 1 (design system and site shell) and Phase 0 (repo, infrastructure, CI). There are no content pages yet; `/` is still the temporary hello page behind a flag, replaced in Phase 4.

## Prerequisites

- Node `22.23.5` or newer 22.x (`.nvmrc`; Payload 3.96 needs `^22.23.5 || ^24.22.3 || >=26.13.1`). `nvm install && nvm use`.
- pnpm 12 (pinned by `packageManager`; `corepack enable` installs the right one). yarn 1.x is not supported by Payload.
- A Postgres 16 database. Locally, a throwaway container is enough:
  `docker run -d --name cems-pg -e POSTGRES_USER=cems -e POSTGRES_PASSWORD=cems -e POSTGRES_DB=cems_dev -p 127.0.0.1:5433:5432 postgres:16-alpine`
- Accounts for deployment: GitHub, Vercel (Pro for the live site: Hobby is non-commercial), Neon, Cloudflare (R2 and Turnstile), Resend and a domain you can verify for sending.

## Setup

```bash
git clone <repo> cems-website && cd cems-website
nvm use
pnpm install
cp .env.example .env     # then fill in the values (table below)
pnpm payload migrate     # create the schema in your database
pnpm dev                 # http://localhost:3000, admin at /admin
```

Open `/admin`: on an empty database it shows "Create first user".

## Environment

All variables are validated by [`src/env.ts`](src/env.ts) (zod). `pnpm build` and `pnpm payload migrate` stop with a message naming every missing or malformed variable. `pnpm check:env` fails if `.env.example` and the variables the code reads ever differ. Never commit `.env*` (only `.env.example`); Vercel's `.env.local` and `.vercel/` are also ignored.

| Variable                                                               | Purpose                                                                                                                    |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URI`                                                         | Neon **pooled** URL, used by the running app                                                                               |
| `DATABASE_URI_UNPOOLED`                                                | Neon **direct** URL, used by `payload migrate*`                                                                            |
| `DATABASE_PUSH`                                                        | `true` lets Payload auto-push schema; honoured only when `NODE_ENV=development` and not on Vercel. Throwaway local DB only |
| `PAYLOAD_SECRET`                                                       | Signs auth tokens (32+ chars)                                                                                              |
| `CRON_SECRET`                                                          | Bearer secret Vercel Cron sends to `/api/payload-jobs/run` (16+ chars)                                                     |
| `PREVIEW_SECRET`                                                       | Authorises draft preview requests (16+ chars)                                                                              |
| `NEXT_PUBLIC_SERVER_URL`                                               | Public origin, no trailing slash. On Vercel previews the per-deployment `VERCEL_URL` is used instead                       |
| `ENABLE_HELLO_PAGE`                                                    | `true` serves the temporary hello page at `/`; anything else gives 404. Set on Preview only. Removed in Phase 4            |
| `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | R2 bucket and S3 API credentials                                                                                           |
| `R2_PUBLIC_URL`                                                        | Public custom domain of the bucket (e.g. `https://media.<domain>`), no trailing slash                                      |
| `R2_PREFIX`                                                            | Optional key prefix to separate environments sharing a bucket                                                              |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_FROM_NAME`                      | Resend API key and verified sender                                                                                         |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`                           | Turnstile widget keys. The secret is only read server-side                                                                 |

Cloudflare publishes testing keys for Turnstile (`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA`); CI uses them.

## Scripts

| Command                                        | What it does                                                                                                          |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev` / `build` / `start`                 | Next.js dev server, production build, production server                                                               |
| `pnpm lint` / `format` / `typecheck`           | ESLint (strict, `@typescript-eslint`, `jsx-a11y`; warnings fail), Prettier, `tsc --noEmit`                            |
| `pnpm test:int`                                | Vitest (env loader, Turnstile verification against Cloudflare, Payload API)                                           |
| `pnpm test:e2e`                                | Playwright against the **built** app (`pnpm build` first). Wipes the `users` table, so it refuses non-local databases |
| `pnpm payload:types` / `payload:importmap`     | Regenerate `src/payload-types.ts` / the admin import map                                                              |
| `pnpm migrate` / `migrate:create <name>`       | Run / create Payload migrations                                                                                       |
| `pnpm check:env`                               | `.env.example` matches the code                                                                                       |
| `pnpm check:content`                           | Content gate (stub until later phases)                                                                                |
| `pnpm check:migrations`                        | Every migration file has run on the database and none is missing (CI runs it after `payload migrate`)                 |
| `pnpm seed:test`                               | Test fixtures (zero, one, many, long-text). Refuses production, Vercel and any non-local database                     |
| `pnpm tsx scripts/extract-icons.ts`            | Regenerates `src/icons/data.generated.ts` from the prototype in `reference/site`                                      |
| `pnpm ci`                                      | `payload migrate && pnpm build`: the Vercel build command                                                             |
| `pnpm tsx scripts/send-test-email.ts <to>`     | Sends one message through Resend                                                                                      |
| `pnpm tsx scripts/verify-turnstile.ts <token>` | Server-side Turnstile check against Cloudflare                                                                        |
| `pnpm tsx scripts/check-bundle-secrets.ts`     | Fails if a secret value appears in `.next/static` (run after build)                                                   |

## Design system and shell (Phase 1)

- **Tokens:** `src/styles/tokens.css` is the only file that may contain raw colours (light and dark follow the OS setting, no toggle). Dark greys from the prototype are named steps (`--grey-950` to `--grey-150`). `--orange-text` is `#b3520b` (prototype `#b9550c`), darkened so it stays AA on the grey panel. Text on the brand orange is charcoal, not white (white on orange is 3.2:1).
- **Styles:** `base.css` (reset, focus ring, skip link, reduced-motion rule), `layout.css` (band, buttons, cards, figures), `shell.css` (header, dropdown, footer), `ui.css` (interactive components). Breakpoints: 1100, 1000, 800, 600, 520; header 980, 880 (burger), 420.
- **Shell:** `src/components/shell/`. Header and footer content come from the `site-settings` and `navigation` globals (seeded by migration with the prototype values, read through `src/lib/site.ts`, revalidated when saved in the admin). Footer year is computed.
- **Components:** `src/components/ui/`: `Band`, `Wrap`, `SectionHead`, `Button`, `Pill`, `Card`, `Figure`, `Breadcrumb`, `CtaBand`, `Tabs`, `Dialog`, `Lightbox`, `Carousel`, `Counter`, `Reveal`, `Marquee`, `Accordion`, `SubNav`, `BarChart`, `Gear`, `LiveRegion`, `Media`, `RichText`.
- **Lab:** with `ENABLE_COMPONENT_LAB=1`, `/_components` shows every component in empty, one, many and long-text states. Playwright and axe run against it.
- **Menu keys:** Businesses dropdown opens on hover (hover devices, 881px and up) and click; Arrow keys, Home and End move; Escape closes and returns focus to the button; focus leaving closes it. The mobile menu traps focus, locks scroll and returns focus to the burger on Escape.

## Users and roles (Phase 2)

| Role     | Can do                                                                                               |
| -------- | ---------------------------------------------------------------------------------------------------- |
| `admin`  | Everything: users, redirects, site settings, navigation, delete, content-rule override               |
| `editor` | Create, edit and publish content, upload media. Cannot manage users, redirects or admin-only globals |
| `viewer` | Read `enquiries` and `applications` only (granted on top of, or instead of, `editor`)                |

- Five wrong passwords lock an account for ten minutes. Passwords need 12+ characters with upper, lower, digit and symbol.
- The first user created on an empty database is always an admin. On a production deployment the "Create first user" screen is closed unless `ALLOW_FIRST_USER=true` is set.
- Migration `phase2_foundation` made every pre-existing user an admin, so nobody was locked out.
- Images carry a **rights** status; the default is `needs-clearing` (fail closed). Only the four values `own`, `licensed`, `public-domain`, `needs-clearing` exist.
- Content rules (`src/lib/contentRules.ts`) reject contract values, PO numbers, personal emails, "74M" and BRT on Energy. Fields opt in through `ruleText`, `ruleTextarea` and `ruleRichText` in `src/fields/ruleText.ts`.
- Icons: `src/icons/data.generated.ts` is generated from the prototype by `pnpm tsx scripts/extract-icons.ts` and committed. Editors pick icons by name from fixed sets.

## Content model (Phase 2)

The sidebar groups are **Pages**, **Businesses**, **Projects and documents**, **People**, **Hotel**, **Poultry**, **Enquiries** and **Settings**. The Payload website template (pages, posts, categories, header, footer, forms, search) is still present under "Template (unused)".

- `docs/schema-map.md` maps every array in the prototype to its collection and field (or says why it was dropped). A test checks every path in it exists.
- `businesses` is one record per business with a `kind` (energy, mep, om, hospitality, poultry). Kind-specific parts of the form are collapsibles on the "Page sections" tab that appear only for the matching kind (Payload ignores conditions on tabs).
- `stats` is the single source for figures that repeat across pages. Pages refer to a figure by key.
- `solar-estimator` holds the estimator constants; `solarDefaults` in `src/lib/solarDefaults.ts` is the fallback until it is saved.
- `documents` accept metadata without a file (for import), but cannot be published without the redacted PDF and a recorded reviewer.
- Open decision for Phase 8: job application CVs need **private** storage. The `applications` collection only holds a reference (`cv.storageKey`), never a public URL.
- Postgres limits identifiers to 63 characters. Field names in `businesses` are kept short for that reason.

## Editing experience (Phase 2)

- **Drafts and versions**: businesses, projects, case studies, documents, people, recognitions, reviews, jobs and the page globals have drafts and keep 25 versions; businesses, projects, case studies and the page globals autosave.
- **Scheduled publish** uses the jobs queue, run by the daily Vercel cron. See `docs/scheduling.md` (hourly needs Vercel Pro).
- **Preview** opens `/next/preview?path=...&previewSecret=...`, which checks the secret (constant time), requires a signed-in staff member, accepts only relative paths and turns on draft mode. Businesses, projects, case studies and the seven page globals have Preview and Live Preview. The pages themselves arrive in Phases 4 to 8.
- **Revalidation**: saving, publishing, unpublishing, renaming or deleting anything refreshes the pages that show it, including the old URL. See `docs/revalidation.md` for the dependency map and the cache-tag contract the pages must follow.
- **Dashboard**: a "Needs attention" widget lists documents not yet redaction-checked, images that need rights clearing (and where they are used), and figures waiting for CEMS to confirm.

## Verification (Phase 2)

- `tests/int/accessMatrix.int.spec.ts` calls Payload's real REST and GraphQL handlers for every collection and global as an anonymous visitor, an editor, a viewer and an admin, and fails if a collection has no decision.
- CI also fails when the committed migrations leave the database behind (`check:migrations`), when changing a field would need a migration that is not committed (`payload migrate:create --skip-empty` finds a diff), or when `payload-types.ts` or the import map is stale.
- `docs/editor-walkthrough.md` is the editor's guide; `tests/e2e/editor-walkthrough.e2e.spec.ts` runs it in a browser.
- The admin uses Payload's built-in avatar (`admin.avatar: 'default'`). The default loads each user's Gravatar, which sends a hash of their email address to a third party on every page.
- Do not name an array field `numbers`: Payload's query builder crashes on it (the migration `rename_numbers_to_figures` fixed two such fields).

## Migrations

The schema is only changed through migrations in [`migrations/`](migrations) (committed). `push` is off everywhere except a throwaway local database.

1. Change collections/globals.
2. `pnpm payload migrate:create <short_name>`: review the generated SQL and commit both files.
3. `pnpm payload migrate` applies it locally; `pnpm payload migrate:status` lists state.
4. On deploy, the Vercel build command (`pnpm run ci`) runs `payload migrate` over `DATABASE_URI_UNPOOLED` **before** building.

## Deploying (Vercel)

- Vercel project `cems-site` (Hobby while building; the live company site needs Pro) is linked to the GitHub repo; build command is `pnpm run ci` (set in `vercel.json`); framework Next.js. Neon runs in AWS us-east-1, which matches Vercel's default function region `iad1`.
- `NEXT_PUBLIC_SERVER_URL` must be added as type **Config**: Vercel refuses `NEXT_PUBLIC_` variables as Secret. Everything else can be Secret. Add `ENABLE_HELLO_PAGE` for Preview only.
- The first `main` deploy runs `payload migrate` against the Production database, so Production variables must exist before the first deploy. A build without them fails fast with the readable `EnvError` list.
- Set variables **separately** for Preview and Production. Preview uses its own Neon branch/database and its own R2 prefix or bucket; Production variables must never be scoped to Preview.
- Preview: `ENABLE_HELLO_PAGE=true`. Production: unset.
- Cron: `vercel.json` calls `/api/payload-jobs/run` daily; Vercel sends `Authorization: Bearer $CRON_SECRET`, checked in `payload.config.ts`.
- R2 bucket CORS must allow `PUT` from the site origins with the `If-None-Match` header and `Content-Type`, because uploads go straight from the browser (`clientUploads`).
- Turnstile widget hostnames: the preview and production hostnames.
- Vercel Analytics is rendered only when running on Vercel.

## Rolling back

- **Code:** in Vercel, "Promote to Production" on the previous good deployment (instant), then revert the commit on `main`.
- **Database:** migrations are forward-only in production. To undo one, add a new migration that reverses it (or restore the Neon branch to a point in time before the deploy: Neon keeps history), then redeploy. `pnpm payload migrate:down` exists but only use it against a database you can lose.

## CI

`.github/workflows/ci.yml` runs on every PR and on `main`: `pnpm install --frozen-lockfile`, format check, lint, typecheck, `check:env`, `check:content`, migrate against a Postgres 16 service, `test:int`, build, bundle secret scan, Playwright against the built app, then uploads the Playwright report. The job is named `ci`; make it a required status check. Dependabot runs weekly with `payload`/`@payloadcms/*` grouped.

## Known warnings and lint exceptions (justified)

- **`pnpm install` reports 4 deprecated packages.** `@esbuild-kit/core-utils` and `@esbuild-kit/esm-loader` come from `@payloadcms/db-postgres > drizzle-kit` (upstream, not ours). `tsconfck` comes from `vite-tsconfig-paths` (used by Vitest, the template's choice). `eslint@9` is flagged as end-of-life; `eslint-config-next@16` targets ESLint 9, so the upgrade to 10 waits for Next/Payload (Dependabot will propose it).
- **Lint exceptions on Payload website-template files.** The template is left intact until Phase 2 decides what stays (plan/phase-00 task 2). `eslint.config.mjs` relaxes `no-non-null-assertion`, `no-unused-vars`, `react-hooks/refs`, `react-hooks/set-state-in-effect` and `jsx-a11y/heading-has-content` for ten named template files only. They go away with those files; new code gets the full strict rules.
- **`next/image` is restricted** to `/api/media/file/**` and `/brand/**` (local) plus the site and R2 hosts (remote), and to qualities 75 and 100.
- **Component directives.** A few `eslint-disable-next-line` comments in `src/components` (Tabs, Dialog, Carousel, Header) each carry a reason. They cover patterns the jsx-a11y rules flag but WAI-ARIA prescribes: tabbable tab panels, a focusable scroll region, delegated key handling on a landmark, a pointer-only dialog backdrop shortcut alongside Escape and a Close button.
- **Header links to pages built later.** Navigation points at `/about`, `/team`, `/projects`, `/contact` and `/businesses/*`, which arrive in Phases 4 to 8. Until then Next prefetches them and gets 404s. `tests/helpers/problems.ts` lists these routes (`UNBUILT_ROUTES`) and tolerates only those; remove each entry when its page ships.
- **Lab SEO score.** Lighthouse SEO on the lab is 58 because it is `noindex` and has no description, by design. Performance, Accessibility and Best Practices are 100.
- **Template routes** (`/[slug]`, `/posts`, `/search`) still exist but are not linked from anywhere and render empty without seeded content.
