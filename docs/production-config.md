# Production configuration

Set these in Vercel (Production environment only). Names and validation: `src/env.ts`; the full list with notes: `.env.example`. Check the shape of a pulled file with `pnpm check:production .env.production.local` (never commit that file).

## Variables
| Name | Production value |
|---|---|
| `NEXT_PUBLIC_SERVER_URL` | `https://www.cemsglobal.org` or the apex, whichever is canonical; no trailing slash |
| `DATABASE_URI` | Neon **pooled** connection string |
| `DATABASE_URI_UNPOOLED` | Neon **direct** connection string (migrations) |
| `DATABASE_PUSH` | unset or `false` |
| `PAYLOAD_SECRET`, `CRON_SECRET`, `PREVIEW_SECRET`, `IP_HASH_SALT` | newly generated, different from every other environment |
| `R2_PRIVATE_BUCKET` | a second bucket with **no public domain** for applicants' CVs, with a CORS rule allowing `PUT` from the live address; the access key must be able to read and write it |
| `R2_*` | production bucket, its S3 endpoint, an access key limited to that bucket, public media domain as `R2_PUBLIC_URL` |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_FROM_NAME` | production key; sender on the verified domain |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | a **production** widget created for the live domain (not the test keys) |
| `ALLOW_FIRST_USER`, `ENABLE_COMPONENT_LAB`, `EMAIL_CAPTURE`, `CV_CAPTURE` | **unset** |

Generate secrets (any machine with Node): `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`.

## Checklist
1. Create the Neon production project/branch; run `pnpm payload migrate` against the direct URL (Vercel does this on every build).
2. Create the first admin user while `ALLOW_FIRST_USER=true` is set for one deployment, then **remove the variable** and redeploy. Create the other accounts in the admin: Umer and each editor with the `editor` role only.
3. Load the content (`pnpm migrate:content --target production --confirm-production`, see `docs/phase3-import.md`) and the redacted PDFs; run `pnpm check:launch`.
4. Cloudflare Turnstile: widget for `cemsglobal.org` and `www.cemsglobal.org`.
5. Resend: add the sending domain; publish the SPF, DKIM and DMARC DNS records Resend shows; wait for "Verified". Send a test to a Gmail and an Outlook inbox, confirm the headers show `dkim=pass`, `spf=pass`, `dmarc=pass`, and that it lands in the inbox, not spam. Record in `docs/email-delivery-test.md`.
6. Confirm no seed or test data exists (`pnpm check:launch`, and look at Businesses, Projects, People, Enquiries in the admin: no "Seed:" or "Pages:" records).
7. Per-business inbox addresses (`businesses[].contactEmail`) entered, or the shared address accepted in writing (decision D4). Settings: "Address for job applications" set to the HR inbox; the CV bucket exists, has no public domain and allows `PUT` from the live address (CORS).
8. Vercel: Pro plan, production domain attached, cron jobs listed (`vercel.json`), Web Analytics on, alerts on.
9. Run `pnpm check:headers https://<site>` and `pnpm check:seo https://<site>`; scan the home page at securityheaders.com (target A) and a project and the Florid page in Google's Rich Results test.
