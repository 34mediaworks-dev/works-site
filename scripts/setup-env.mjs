// LOCAL TESTING ONLY. Run with: npm run setup
// Recreates .env for your local Mac + MySQL setup if it's missing. Never touches an existing .env.
// Uses a fixed, non-secret APP_SECRET so that re-running this after .env goes missing never breaks
// an admin account created earlier on this machine. Before deploying to a real server (GoDaddy),
// set a freshly generated, random APP_SECRET there instead — never reuse this value in production.
import { existsSync, writeFileSync } from "node:fs";

const LOCAL_DEV_APP_SECRET = "f3a9c1e7b5d82046918a7c3e5f1b9d04c6a8e2f1b3d5906748a1c9e3b5d7f902";

if (existsSync(".env")) {
  console.log(".env already exists here — left unchanged. (Delete it first if you really want to reset it.)");
} else {
  writeFileSync(
    ".env",
    `SITE_URL=http://localhost:3000
DATABASE_URL=mysql://works:devpass123@localhost:3306/works
APP_SECRET=${LOCAL_DEV_APP_SECRET}
RESEND_API_KEY=
EMAIL_FROM=
OWNER_NOTIFY_EMAIL=34media.works@gmail.com
`
  );
  console.log("Created .env for local testing, using the fixed local APP_SECRET.");
  console.log("Your existing admin account will keep working, since this value never changes.");
}
