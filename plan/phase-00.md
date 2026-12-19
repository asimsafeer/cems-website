# Phase 0: Repo, infrastructure, CI

**Goal:** an empty but branded Next.js + Payload app that builds, migrates its database and deploys to a Vercel preview on every push, with every external service connected and verified.

**Prerequisites:** accounts for GitHub, Vercel, Neon, Cloudflare (R2 and Turnstile), Resend. A domain you control for email sending (can be a temporary one until `cemsglobal.org` is available). Read `README.md` §1 and §3.

## Tasks

1. **Repo.** Create a new repository `cems-website` (separate from this folder). Keep `site/` and `plan/` as reference outside it, or in a `reference/` folder that is excluded from the build. Add `.gitignore`, `.nvmrc` (Node 22), `.editorconfig`, Prettier, ESLint (strict, `@typescript-eslint`, `jsx-a11y`).
2. **Scaffold.** Start from the Payload 3.96 `with-vercel-website` template (Deploy button, then clone) or `npx create-payload-app@latest -t website --db postgres`. Confirm in `package.json`: `payload`, `@payloadcms/next`, `@payloadcms/db-postgres` all `3.96.x`; `next` within the supported range (`>=16.4.5 <17`); `react` `~19.2.9`; `sharp` present. Remove template demo content you will not use (demo posts, seed button content, blog features) only after Phase 2 decides what stays; for now leave the template intact but unreferenced from navigation.
3. **Environment.** Create `.env.example` with every variable and a one-line description: `DATABASE_URI` (Neon pooled), `DATABASE_URI_UNPOOLED` (migrations), `PAYLOAD_SECRET`, `CRON_SECRET`, `PREVIEW_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `S3_*` / `R2_*` (bucket, endpoint, key id, secret, public URL), `RESEND_API_KEY`, `EMAIL_FROM`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`. Add a typed env loader (`src/env.ts`, zod) that fails the build with a clear message when a required variable is missing. Never commit real values. Also add the Vercel-created `.env.local` / `.vercel/` to `.gitignore` (the existing `site/.env.local` contains a Vercel token: do not copy it into the new repo; rotate it if it was ever shared).
4. **Database.** Create a Neon project in the region closest to your Vercel functions. Configure `postgresAdapter` with the pooled URL. `push: false` everywhere except local development against a throwaway DB. Generate the first migration (`pnpm payload migrate:create initial`) and commit `/migrations`.
5. **Storage.** Create an R2 bucket and public custom domain (for example `media.<domain>`). Configure `s3Storage` for the `media` collection with `clientUploads: true` and `disablePayloadAccessControl: true`, `generateFileURL` pointing at the public domain. Set the bucket CORS to allow `PUT` from the site origins and the `If-None-Match` header. Add the media host to `images.remotePatterns` in `next.config`.
6. **Email.** Verify a sending domain in Resend. Configure `resendAdapter` with `defaultFromAddress` / `defaultFromName` from env.
7. **Turnstile.** Create a widget (managed mode) for the preview and production hostnames. Store the keys in env only.
8. **Vercel.** Link the repo. Build command `pnpm run ci` = `payload migrate && pnpm build`. Set environment variables for Preview and Production separately (separate Neon branches or databases per environment; never let a preview deploy write to the production DB). Region of functions equals the Neon region. Add `vercel.json` cron for the jobs queue (`/api/payload-jobs/run`, daily, protected by `CRON_SECRET`). Enable Vercel Analytics.
9. **Scripts.** `pnpm dev`, `build`, `start`, `lint`, `format`, `typecheck` (`tsc --noEmit`), `test:int` (Vitest), `test:e2e` (Playwright), `payload:types`, `payload:importmap`, `migrate`, `check:content` (stub that exits 0 now, filled in as phases land).
10. **CI.** GitHub Actions on every PR: install (pnpm cache), lint, typecheck, `test:int`, build against a CI Postgres service, `test:e2e` against the built app, upload Playwright report. Add a required status check. Dependabot (weekly) with grouping for `payload*`.
11. **Hello page.** Replace the template home with a minimal branded page (charcoal/orange, Archivo placeholder through `next/font`, CEMS logo) so you can verify fonts, images and the preview pipeline. This page is replaced in Phase 4; it must not contain placeholder marketing copy that could ship by accident: it is only reachable on preview deployments (guard with an env flag) and removed by Phase 4.
12. **Docs.** `README.md` in the new repo: prerequisites, setup, env table, how to run, how migrations work, how to deploy, how to roll back.

## Files and services touched
`package.json`, `next.config.ts`, `payload.config.ts`, `src/env.ts`, `.env.example`, `vercel.json`, `.github/workflows/ci.yml`, `migrations/*`, Neon, R2, Resend, Turnstile, Vercel project settings.

## Acceptance criteria

Global Definition of Done (`README.md` §3) applies, plus:

- [ ] A fresh clone follows the new repo README and gets a running app with `pnpm install && pnpm dev` (admin reachable at `/admin`, first-user creation works).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test:int`, `pnpm build` and `pnpm test:e2e` all pass locally and in CI with zero warnings that you have not explicitly justified in the README.
- [ ] A push to a branch produces a Vercel preview; the build runs migrations; the preview serves the hello page with zero console errors.
- [ ] Preview and Production use different databases and different R2 prefixes or buckets; a test confirms a preview deploy cannot read the production database URL.
- [ ] Upload test: an 8 MB JPEG uploaded in the admin from the preview deploy lands in R2, is served from the public media domain, and renders through `next/image` (proves `clientUploads` and `remotePatterns`).
- [ ] Email test: a script `pnpm tsx scripts/send-test-email.ts` delivers a message through Resend from the verified domain.
- [ ] Turnstile test: a script or e2e test shows the server-side verify call rejects a bad token and accepts the widget's test token.
- [ ] `src/env.ts` fails the build with a readable error when any required variable is removed (test it by removing one).
- [ ] No secret appears in git history, client bundle (`grep` the `.next/static` output for key prefixes) or CI logs.
- [ ] Dependabot and branch protection are on; CI is required to merge.
- [ ] `.env.example` lists every variable the code reads and nothing else (a script compares the two).

## Verification
```
pnpm install --frozen-lockfile
pnpm lint && pnpm typecheck && pnpm test:int && pnpm build && pnpm test:e2e
pnpm payload migrate:status
```
Then open the preview URL, open `/admin`, upload a large image, and check the browser console and network tab.

## Out of scope
Any real page, collection design or content (Phases 1 to 4).
