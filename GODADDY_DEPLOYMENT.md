# Deploying to GoDaddy Node.js hosting

> Written without access to your GoDaddy account. Menu names change; follow the intent and confirm against GoDaddy's current docs.

## 1. Before you start
- Confirm your plan supports Node.js apps and managed MySQL, and which Node version is offered (this project needs **22**; if only older is offered, tell me and I will adjust).
- Create a MySQL database + user in the hosting dashboard; note host, port, name, user, password.
- Create a Resend account, verify your sending domain (DNS records), create an API key.

## 2. Build
Run locally (or in CI): `npm ci && npm run build`. Never upload `node_modules` or `.env`.
ZIP option: `zip -r deploy.zip . -x "node_modules/*" ".env" ".next/cache/*"` (include `.next` only if the host does not build for you).

## 3. Configure
Set environment variables in the hosting dashboard (never in the ZIP): `SITE_URL`, `DATABASE_URL`, `APP_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_NOTIFY_EMAIL`.
Build command `npm ci && npm run build`; start command `npm start`; the app listens on `process.env.PORT`.

## 4. Database
From the host's SSH/terminal (or locally with the remote DB allowed): `npm run db:migrate`, then `npm run owner:create`.

## 5. Domain and HTTPS
Point your domain's DNS (A/CNAME as GoDaddy instructs for the app) and enable the free/managed SSL certificate. Verify: open `https://yourdomain/` (padlock), `http://` redirects to `https://`, and `curl -I https://yourdomain/` shows the Strict-Transport-Security header.

## 6. Logs
Use the hosting dashboard's application/Node logs. Application errors also surface as failed rows in `/admin/notifications`.

## 7. Updates from GitHub
Push to the connected branch → redeploy from the dashboard → run `npm run db:migrate` if migrations changed → smoke test (home page, submit a test enquiry, admin login).

## 8. Rollback
1. Redeploy the previous Git commit/tag (or previous ZIP).
2. Migrations here are forward-only. Before every deploy that includes a migration, take a database backup/export; to roll back schema, restore it.
3. Smoke test again.

## 9. After go-live checklist
Submit a real enquiry; confirm both emails arrive and appear in `/admin/enquiries`; sign in as Owner with MFA.
