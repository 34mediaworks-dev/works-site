// One-time Owner activation. Run on the server: npm run owner:create
import mysql from "mysql2/promise";
import readline from "node:readline/promises";
import { hashPassword, newTotpSecret, verifyTotp, encrypt } from "../src/lib/crypto";
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ssl = process.env.DATABASE_SSL === "true" ? { minVersion: "TLSv1.2" as const, rejectUnauthorized: true } : undefined;
const c = await mysql.createConnection({ uri: process.env.DATABASE_URL!, ...(ssl ? { ssl } : {}) });
const [[own]] = (await c.query("SELECT COUNT(*) n FROM admin_users u JOIN roles r ON r.id=u.role_id WHERE r.name='owner'")) as any;
if (own.n > 0) { console.error("An owner already exists. Aborting."); process.exit(1); }
const email = (await rl.question("Owner email: ")).trim().toLowerCase();
const name = (await rl.question("Owner name: ")).trim();
const pw = await rl.question("Password (min 12 chars): ");
if (pw.length < 12 || !email.includes("@")) { console.error("Invalid email or password too short."); process.exit(1); }
const secret = newTotpSecret();
console.log(`\nAdd this to your authenticator app (manual key): ${secret}\nURI: otpauth://totp/WORKS:${encodeURIComponent(email)}?secret=${secret}&issuer=WORKS\n`);
const code = (await rl.question("Enter the 6-digit code from your app to confirm: ")).trim();
if (!verifyTotp(secret, code)) { console.error("Code incorrect. Nothing was created."); process.exit(1); }
const [[role]] = (await c.query("SELECT id FROM roles WHERE name='owner'")) as any;
await c.query("INSERT INTO admin_users (email,name,password_hash,role_id,mfa_secret_enc,mfa_enabled) VALUES (?,?,?,?,?,TRUE)", [email, name, await hashPassword(pw), role.id, encrypt(secret)]);
console.log("Owner created. You can now sign in at /admin/login."); await c.end(); rl.close();
