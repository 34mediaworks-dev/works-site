import mysql from "mysql2/promise";
import readline from "node:readline/promises";
import { hashPassword } from "../src/lib/crypto";
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ssl = process.env.DATABASE_SSL === "true" ? { minVersion: "TLSv1.2" as const, rejectUnauthorized: true } : undefined;
const c = await mysql.createConnection({ uri: process.env.DATABASE_URL!, ...(ssl ? { ssl } : {}) });
const email = (await rl.question("Account email: ")).trim().toLowerCase();
const pw = await rl.question("New password (min 12 chars): ");
if (pw.length < 12) { console.error("Too short. Nothing changed."); process.exit(1); }
const [res] = (await c.query("UPDATE admin_users SET password_hash=? WHERE email=?", [await hashPassword(pw), email])) as any;
if (!res.affectedRows) { console.error("No account with that email. Nothing changed."); process.exit(1); }
await c.query("DELETE FROM login_attempts WHERE email=?", [email]);
console.log("Password updated. You can sign in now."); await c.end(); rl.close();
