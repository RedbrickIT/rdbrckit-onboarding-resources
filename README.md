# Redbrick IT Onboarding Resources

Internal page where new employees pick up their email signature generator,
desktop wallpapers, and account icons. Built from the
[Figma design](https://www.figma.com/design/REHRfjapz1aMK5OIBgt0Mi/Redbrick-IT-Projects?node-id=390-499&m=dev),
with the page's content managed in a CMS so links and files can change without
a deploy.

**One app, one deploy.** Payload runs inside the Next.js app rather than as a
separate server, so the admin panel is at `/admin` in the same project and the
whole thing ships to Vercel on its own.

## Stack

| Piece      | Version  | Notes                                                                  |
| ---------- | -------- | ---------------------------------------------------------------------- |
| Next.js    | 16.3.3   | App Router, Turbopack, React Server Components                         |
| React      | 19.2.8   |                                                                        |
| TypeScript | 7.0.2    | The native (Go) compiler — see [Known constraints](#known-constraints) |
| Payload    | 3.88.0   | Mounted into the App Router at `/admin`                                |
| Database   | Postgres | Neon in production, a Docker container locally                         |

Styling is plain CSS Modules with design tokens in
[`app/(frontend)/globals.css`](<app/(frontend)/globals.css>) — no
Tailwind, matching `rdbrckit-equipment-marketplace`.

## Layout

```
app/(frontend)/     the public page
app/(payload)/      the admin panel and Payload's API  (Payload owns these)
collections/        the content model
components/         UI — none of it is CMS-aware
lib/                CMS reads and shared types
migrations/         database schema history
payload.config.ts
```

## Run it locally

```bash
docker compose up -d

pnpm install
cp .env.local.example .env.local   # then set PAYLOAD_SECRET
pnpm payload:migrate:safe
pnpm seed
pnpm dev
```

- Site: <http://localhost:3000>
- Admin: <http://localhost:3000/admin> — create your user on first visit

The seed fills in the sections, groups, and button labels from the design. It
refuses to run if any content already exists, so it can't clobber your edits.
If the database is empty or unreachable the page falls back to the design's own
copy rather than rendering blank.

> Postgres runs on **5434**, not 5432 — your `rustdesk-portal` and
> `sf-signature` containers already have 5432 and 5433.

> **pnpm, not npm.** `package.json` pins `packageManager: pnpm@12.26.0`. Any
> pnpm from 10 on switches itself to that version, so whichever one you have
> installed works. Dependency install scripts only run if
> [`pnpm-workspace.yaml`](pnpm-workspace.yaml) allows them. The one present,
> esbuild's, is deliberately off.

---

## What I need you to do

Steps 1–3 get it live. Everything is one Vercel project.

### 1. Create the Neon database

In Vercel: **Storage → Create Database → Neon**. Open it and copy the
**pooled** connection string — the host contains `-pooler`, which matters
because serverless functions open and drop connections constantly and the
pooler is what keeps that from exhausting Neon's connection limit.

```
postgresql://USER:PASSWORD@ep-xxxx-pooler.us-west-2.aws.neon.tech/neondb?sslmode=require
```

### 2. Set the environment variables

On the Vercel project:

```bash
DATABASE_URI=<the Neon pooled connection string from step 1>
PAYLOAD_SECRET=<openssl rand -base64 32>
```

### 3. Deploy

Point Vercel at this repo. The app is at the repository root, so leave the
root directory setting empty.

Vercel sees `pnpm-lock.yaml` and installs with pnpm. Leave the install command
on its default. Set the build command to run migrations first:

```bash
pnpm payload:migrate:safe && pnpm build
```

Payload refuses to push schema changes in production — that's deliberate, so a
deploy can never silently alter the database. `migrations/` is the schema
history, and the initial migration creates all twelve tables.

> **Use `payload:migrate:safe`, not `payload migrate`, in CI.** Dev-mode schema
> pushes leave a `dev` marker row (batch `-1`) in `payload_migrations`. Plain
> `payload migrate` prompts for confirmation when it sees that row, and with no
> TTY the prompt **never resolves** — the build hangs until the job times out.
> `--forceAcceptWarning` does not help; the CLI only forwards that flag to
> `migrate:create` and `migrate:fresh`, never to plain `migrate`.
>
> [`scripts/migrate.ts`](scripts/migrate.ts) decides without prompting. If the
> marker is there but every migration has already been applied, the marker is
> vestigial — it drops it and continues. If migrations are genuinely pending on
> a dev-pushed schema, it exits non-zero and explains, rather than risking a
> half-applied migration. It never exits 0 without having applied what was
> pending, so a green build can't hide a skipped migration.
>
> `pnpm payload:migrate:status` lists the rows if you want to look yourself.

Then open `https://<your-site>/admin` and create the first admin user.

### 4. Fill in the content

The seeded buttons have labels but no destinations, and render as inert pills
until you give them one. In **Resource Sections**, give each link a **URL** and
it becomes a working button, opened in a new tab.

There is no file upload. Wallpapers and icons are linked from wherever they
already live — Drive, Dropbox, a CDN — rather than stored here. See
[Known constraints](#known-constraints) for why.

Publishing repaints the page immediately — an `afterChange` hook calls
`revalidatePath` directly. No webhook to configure.

Two deliberate details, in case they look like oversights:

- **The Figma design lists "Delivra" twice** under Account Icons, once per row.
  That was a typo — the second one is **Duplex**, and the seed reflects that.
  The design file itself still says Delivra.
- **"Submit a Ticket"** in the header is intentionally unlinked, matching the
  marketplace site. It renders as an inert pill. To wire it up, swap the
  `<span>` for an `<a>` in [`components/Header.tsx`](components/Header.tsx) —
  there are two, one for desktop and one for the mobile menu.

---

## Content model

```
Resource Section
├── title    e.g. "Email Signatures"      -> section heading
├── order                                 -> sort order on the page
└── groups[]
    ├── label  e.g. "Wallpapers"          -> the small-caps label
    ├── note   optional                   -> italic text above the label
    └── links[]
        ├── label  e.g. "Animoto"         -> the button text
        └── url    optional               -> opens in a new tab
```

Adding a section or group in the admin adds it to the page. No code change.

Changing this model means generating a migration:

```bash
pnpm payload:migrate:create
```

## How the design maps to code

Worth knowing if you compare the code to the Figma file side by side:

- **The button grid isn't hard-coded.** A button is 304px with a 32px gutter,
  which packs exactly four across the 1312px content box. The 4-then-3 wrap
  under Account Icons falls out of the grid track sizing, so adding an eighth
  icon in the CMS wraps correctly on its own.
- **The hero is 540px, not 620px.** Figma floats the header over the hero and
  reserves 80px of top padding for it. Here the header sits in normal flow and
  the hero takes the remaining 540px — same rendered result, simpler layout.
- **Button states use an inset shadow, not a border.** Figma draws the hover
  and pressed strokes as inside strokes. A real 2px border would grow the pill
  by 4px and shift the whole grid on every hover.
- **Dividers are backgrounds, not images.** All three rules in the design export
  as 2px white SVG strokes, so they're plain CSS.
- **Logos and social icons are the real vectors** from the Figma file, carried
  over from `rdbrckit-equipment-marketplace`. The Redbrick badge and wordmark
  are SVG, despite looking raster in the design. Each social glyph keeps its own
  dimensions — LinkedIn is 16 × 15.635, not square.

`Header`, `Footer`, and `SocialIcons` are ported from the marketplace site, so
the scroll-hide bar, the hamburger-to-X mobile menu, and the nav hover rings
behave identically across both properties.

## Known constraints

**TypeScript 7 and linting: Oxlint, not ESLint.** TypeScript 7.0.2 is the
native Go compiler, and `typescript-eslint` doesn't support it — it throws at
import time on `major >= 7` ([typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940)).
From 16.5.0, `eslint-config-next` also declares `typescript` as a peer
`<6.1.0`, which TypeScript 7 can't satisfy (npm refused the install outright).

Linting is therefore [Oxlint](https://oxc.rs/docs/guide/usage/linter), which
parses TypeScript itself and doesn't depend on the TS compiler API.
[`.oxlintrc.json`](.oxlintrc.json) carries the rule set `eslint-config-next`
uses (Next.js, React, React Hooks including the React Compiler rules, jsx-a11y)
on top of Oxlint's default correctness rules. Existing
`eslint-disable-next-line` comments are honoured. Two exclusions:

- `migrations/**` is ignored — Payload generates those files (Prettier skips
  them for the same reason).
- `jsx-a11y/prefer-tag-over-role` is off: links without a URL deliberately
  render as an inert `<span role="link" aria-disabled="true">` so the button
  grid keeps its shape.

Type correctness is unaffected — `pnpm typecheck` (tsc 7) and the type check
`next build` runs both cover it.

**No file uploads.** Links point at files hosted elsewhere rather than files
stored here, and the `media` collection was removed in
`20260827_212420_remove_media_uploads`.

Uploads were built on Vercel Blob first and did not work. The store attached to
this project is Blob's newer generation — it provisions `BLOB_STORE_ID` and
`BLOB_WEBHOOK_PUBLIC_KEY`, which classic Blob never does — and
`@payloadcms/storage-vercel-blob` 3.88.0 only speaks the original client-token
flow (`handleUpload`/`upload`), never the presigned one
(`handleUploadPresigned`/`uploadPresigned`). Browser uploads got a 400 on every
`PUT /?pathname=...` and the SDK's retries made it look like a hang. Routing
through the server instead failed too, and 3.88.0 is the latest release, so
there was no version to upgrade to.

Storing files as base64 in Postgres was considered and rejected: it inflates
every file by a third, keeps Vercel's 4.5MB function body cap either way, and
turns each download into a function invocation that buffers the whole file. If
uploads are ever wanted again, an S3-compatible bucket
(`@payloadcms/storage-s3`, pointed at R2 or S3) is the path — that adapter does
not depend on any of the above.

**Why not `@payloadcms/db-vercel-postgres`.** It's built on `@vercel/postgres`,
which is deprecated: Vercel Postgres migrated to Neon as a native integration,
which is the database this points at anyway. `@payloadcms/db-postgres` against
Neon's pooled endpoint is the current path.

**Payload owns `app/(payload)/`.** Those files are generated scaffolding.
`importMap.js` and `payload-types.ts` are regenerated by
`pnpm payload:importmap` and `pnpm payload:types` — don't hand-edit them.

## Scripts

Run from the repository root:

| Command                       | Does                                      |
| ----------------------------- | ----------------------------------------- |
| `pnpm dev`                    | Dev server on :3000                       |
| `pnpm build`                  | Production build (includes typecheck)     |
| `pnpm typecheck`              | `tsc --noEmit` with TypeScript 7          |
| `pnpm lint`                   | Oxlint                                    |
| `pnpm format`                 | Prettier                                  |
| `pnpm seed`                   | Populate an empty CMS from the design     |
| `pnpm payload:migrate:safe`   | Apply pending migrations, never prompting |
| `pnpm payload:migrate:status` | List migrations and whether they ran      |
| `pnpm payload:migrate:create` | Generate a migration after a model change |
| `pnpm payload:types`          | Regenerate `payload-types.ts`             |
| `pnpm payload:importmap`      | Regenerate the admin import map           |
