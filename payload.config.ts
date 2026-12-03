import path from "node:path";
import { fileURLToPath } from "node:url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";

import { Users } from "./collections/Users";
import { ResourceSections } from "./collections/ResourceSections";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Resolve the Postgres connection string.
 *
 * DATABASE_URI is what this project sets locally. The other two are what
 * Vercel's Neon integration injects when a database is linked to the project,
 * so accepting them means the deploy works off the linked store without
 * anyone hand-copying a connection string into a second variable.
 *
 * Prefer the pooled URL these provide: serverless functions open and drop
 * connections constantly, and the pooler is what keeps that inside Neon's
 * connection limit.
 */
function databaseUri(): string {
  const uri =
    process.env.DATABASE_URI ??
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL;

  if (!uri) {
    throw new Error(
      "No database connection string. Set DATABASE_URI, or link a Neon " +
        "database to the Vercel project so it provides DATABASE_URL.",
    );
  }

  return uri;
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: "— Redbrick IT Onboarding",
      // The site's own favicon (app/icon.png, served at /icon.png) in place of
      // Payload's.
      icons: [
        { rel: "icon", type: "image/png", sizes: "64x64", url: "/icon.png" },
      ],
    },
    components: {
      graphics: {
        // Redbrick header above the sign-in fields, in place of Payload's logo.
        Logo: "/components/admin/LoginBrand#LoginBrand",
      },
    },
  },

  collections: [ResourceSections, Users],

  editor: lexicalEditor(),

  db: postgresAdapter({
    pool: {
      connectionString: databaseUri(),
    },
    // Payload pushes schema changes straight to the database in development.
    // In production it refuses to, so a deploy can't silently alter the
    // schema — run `npm run payload:migrate` as part of the release instead.
    push: process.env.NODE_ENV !== "production",
  }),

  // Used to sign cookies and hash tokens. Changing it invalidates existing
  // admin sessions.
  secret: process.env.PAYLOAD_SECRET ?? "",

  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },

  // No plugins. File uploads were removed in favour of external download
  // links, so there is no storage adapter to wire up.
  plugins: [],
});
