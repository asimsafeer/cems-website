# Content and media import (Phase 3): how to run it

Everything the approved prototype held now has a place in Payload. These scripts move it there, can be run
again at any time, and check the result. Nothing here renders a page.

## The pieces

| Command | What it does | Writes |
| --- | --- | --- |
| `pnpm extract:prototype` | Reads `reference/site` (a copy of the prototype's `site/` folder): the data arrays and the hard-coded copy of all 10 pages. `--check` fails if the committed output is stale. | `scripts/out/` (committed) |
| `pnpm optimise:images` | Turns the 113 image files into 109 distinct upload-ready files (max 1600 px, WebP or PNG, no metadata, true sizes) and merges alt text, credit, rights and focal points. | `scripts/out/images/` (git-ignored), `scripts/out/media-manifest.json`, `docs/media-rights.md` |
| `pnpm migrate:content` | Imports through the Local API. `--dry-run` rehearses everything in a transaction that is rolled back. `--draft` imports drafts only. No flag imports and publishes what the rights gate allows. `--only <step>` runs one step (and the earlier ones, which change nothing once imported). `--target preview` for the Neon preview database. | the database, `docs/content-changes.md` |
| `pnpm migrate:verify` | Compares the prototype's counts with the database (71 checks), walks every relationship, runs the content rules over every text, lists published content that uses an image still needing clearing, and lists documents holding a file without a named reviewer. Exits 1 on any mismatch. | nothing |
| `pnpm check:imported`, `pnpm check:relations` | The content-rule and relationship checks on their own. | nothing |
| `pnpm redact:pdf` | Drafts redacted copies of the scanned work orders. See `docs/redaction-checklist.md`. | the folder you name |

Typical run on an empty local database (use a database of its own; the integration tests use `cems_dev`):

```bash
nvm use 22
export DATABASE_URI=postgresql://cems:cems@127.0.0.1:5433/cems_import   # created once: CREATE DATABASE cems_import
export DATABASE_URI_UNPOOLED=$DATABASE_URI
pnpm migrate                                   # the schema
pnpm extract:prototype && pnpm optimise:images
pnpm migrate:content --dry-run                 # rehearsal, rolled back, uploads nothing
pnpm migrate:content --draft                   # everything as drafts
pnpm migrate:content                           # publish what may be published
pnpm migrate:verify
```

## Safety

- The importer refuses production outright (it reads the git-ignored `.env.neon-production` and `.env.r2-production` to recognise it), refuses Vercel and `NODE_ENV=production`, and refuses a database that does not match `--target`.
- **Do not set `R2_PREFIX`.** The storage plugin then adds a `prefix` column the database does not have and every upload fails. Local and preview imports both write to the bucket named in the environment, under the same file names, so a repeat upload replaces the same object.
- Media are uploaded for real in a normal run (about 110 files, about 7 minutes locally because Payload builds 11 sizes of each). A dry run uploads nothing.

## What it guarantees

- **Idempotent.** Records are found by a stable key (slug, kind, code, number, or a name that does not change) and rewritten only when different. A second run creates and updates nothing, and creates no new versions. Wording rules apply to the key too, so a renamed record is still found.
- **Relationships by key, never by title.** A document is tied to its project through `scripts/data/documents.ts`.
- **Nothing silent.** Every wording change, every guess and every omission is written to `docs/content-changes.md` with a status column for CEMS.
- **Rights.** Published versions leave out any row that uses an image marked "needs clearing"; the draft keeps it, and publishing it is blocked until the image is replaced or cleared. `docs/media-rights.md` lists each one with its owner.
- **Documents.** The 11 records carry metadata only: no PDF is uploaded, they are always drafts, and `redactionChecked` is false.
- **Reviews and clients.** Reviews are drafts until written consent is recorded. Clients import with "Show in the logo banner" off until CEMS gives permission to show each logo.

## When the prototype or a decision changes

- Edit the prototype copy in `reference/site`, run `pnpm extract:prototype`, and read the diff of `scripts/out/` in review.
- Wording rules: `scripts/lib/migrate/normalise.ts`. Spellings of district names: `scripts/data/district-names.ts`. People merges and flags: `scripts/data/people.ts`. Figures: `scripts/data/stats.ts`. Rights and credits: `scripts/data/media-manifest.ts`. Documents, case study labels and Home cards: `scripts/data/documents.ts`.
- `MIGRATE_DEBUG=1 pnpm migrate:content` prints why a record counts as changed.
