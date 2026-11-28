# .WORKS — Yogeshwar R portfolio site

Next.js 15 (App Router) · React 19 · TypeScript · MySQL via Drizzle · custom CSS (no Tailwind).

## Quick start
```bash
cp .env.example .env      # fill DATABASE_URL, APP_SECRET, RESEND_API_KEY, EMAIL_FROM, OWNER_NOTIFY_EMAIL, SITE_URL
npm install               # creates package-lock.json — commit it
npm run db:migrate        # applies migrations/*.sql (run again after every update — it skips ones already applied)
npm run owner:create      # one-time Owner activation (password + authenticator app)
npm run dev               # http://localhost:3000
```
Every script above (`dev`, `build`, `start`, `db:migrate`, `owner:create`, `password:reset`) loads `.env` itself — there's no need to run `source .env` or export anything into your shell first. If `.env` is missing, the command fails immediately with a clear "can't find .env" error rather than a confusing one later.

## What works in this version
- Public pages: `/`, `/about`, `/work`, `/work/[slug]`, `/services`, `/contact`, `/privacy-policy`, `/terms`, 404; sitemap.xml, robots.txt, JSON-LD, canonical URLs, per-page metadata. All server-rendered/static.
- Contact form → validated server-side → saved in MySQL with unique reference (`WRK-YYYY-XXXXXX`), honeypot, minimum-fill-time, per-IP throttle (5/hour), duplicate-submission detection, client confirmation + owner alert emails (Resend), delivery log, retry from admin.
- Admin: password + TOTP sign-in, DB-backed sessions (httpOnly, SameSite=Strict), login throttling, activity log, dashboard, enquiry list/detail with status + notes.
- Admin editing: add/edit/publish-toggle/delete for projects and services, editable content blocks (homepage tagline, about intro, etc.), editable settings (contact email/phone/handle/instagram), per-page SEO overrides, and media upload (JPEG/PNG/WebP/GIF, ≤8MB). Public pages revalidate every 60s, so edits appear without a rebuild. While the database is empty, public pages fall back to the starter content in `src/content/site.ts`.
- Media storage: uses Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set (persists across redeploys — the normal case once a Blob store is connected on Vercel); otherwise falls back to writing `public/uploads/` on disk, which works for local dev and traditional Node hosts but not on read-only/serverless filesystems.
- Owner creation is only possible via the server-side CLI script. There is no public registration.

## NOT built yet (be aware)
- File uploads on the enquiry form (not enabled).
- Role/permission tables exist but access is checked by role name (`owner`/`editor`) only.
- No admin-side password-reset or user-invite flow (there's a CLI script, `npm run password:reset`); extra admins must be inserted manually.
- Some project descriptions (Power of Biogas, Wooden Legacy of Kumta) are placeholders — the PDF had only title cards for them.
- The .WORKS logo is rendered as red text, not the original artwork. Supply the logo file to replace it.

## Commands
`npm run build` · `npm start` · `npm run typecheck` · `npm test` (needs `tsx`, in devDependencies)
