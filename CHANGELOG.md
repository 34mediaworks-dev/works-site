# Changelog
## 0.1.0
- Initial build: public pages, enquiry workflow, MFA admin sign-in, enquiry management, MySQL schema + migration, docs.

## 0.2.0
- Added working admin editing for Projects, Services, Content, Settings and SEO (server actions + forms), backed by new `cover_path`/`cover_alt`/`role`/`tags` columns on `projects` (migration 0001).
- Public pages (home, about, work, work/[slug], services, contact, sitemap) now read from the database via `src/lib/content.ts`, falling back to the built-in starter content when the database is empty or unreachable; pages revalidate every 60 seconds so admin edits appear without a rebuild.
- Allowed external `https://` images in `next.config.mjs` so an admin-entered image URL doesn't break the build.
- Fixed: `/admin` now forces dynamic rendering so `next build` no longer fails trying to prerender pages that need a database.
- Fixed: `turbopack.root` set explicitly to stop Next.js from misreading a stray lockfile in the home directory.
- Added `scripts/reset-password.mts` and `npm run password:reset` for resetting the Owner's password without touching MFA.
- Renamed `scripts/migrate.ts` / `scripts/create-owner.ts` to `.mts` (top-level `await` needs the ESM extension under this project's module settings).
- Fixed the migration runner swallowing the first SQL statement when a file starts with a `--` comment line.

## 0.2.1
- Removed the `next/font/google` dependency (Hanken Grotesk, Newsreader): the build no longer needs internet access to fetch fonts. Uses the system font stack (San Francisco / Segoe UI / Roboto on sans, Georgia/Palatino on serif-italic) instead, which looks close to the original and never breaks the build on a slow or filtered connection.

## 0.3.0
- Added a real upload button on Admin → Media: JPEG/PNG/WebP/GIF up to 8 MB, saved to `public/uploads/`, listed with a copyable path and a delete button. Replaces the earlier "not built yet" placeholder.

## 0.3.1
- Fixed a regression: `src/app/admin/layout.tsx` was missing `export const dynamic = "force-dynamic"`, so `next build` could again try to prerender an admin page and fail with "DATABASE_URL is not set" depending on code order. This directive is back and now permanently part of the project source (not something to re-apply by hand).

## 0.3.2
- `npm run dev/build/start` and the `db:migrate`/`owner:create`/`password:reset` scripts now load `.env` themselves via Node's `--env-file` flag. Manually running `source .env` (or `set -a; source .env; set +a`) first is no longer needed and no longer has any effect on these — if `.env` is missing or misplaced, the command now fails immediately with a clear error instead of starting with empty configuration and failing unpredictably per page.

## 0.3.3
- Added `npm run setup`: recreates a missing `.env` for local testing with a fixed, non-secret `APP_SECRET`, so a lost `.env` file can never again lock you out of an admin account created earlier on the same machine. Never run this on a real server — generate a unique random `APP_SECRET` there instead.

## 0.4.0
- Added support for hosted MySQL providers that require TLS (e.g. TiDB Cloud, PlanetScale): set `DATABASE_SSL=true` alongside `DATABASE_URL`. Also set a 60-second idle timeout on the connection pool so long-idle connections aren't silently dropped by the provider.
