import mysql from "mysql2/promise";
import { readdirSync, readFileSync } from "node:fs";
// Hosted MySQL providers (TiDB Cloud, PlanetScale, etc.) require TLS; DATABASE_SSL=true
// mirrors the same option src/db/index.ts uses for the running app.
const ssl = process.env.DATABASE_SSL === "true" ? { minVersion: "TLSv1.2" as const, rejectUnauthorized: true } : undefined;
const c = await mysql.createConnection({ uri: process.env.DATABASE_URL!, ...(ssl ? { ssl } : {}) });
await c.query("CREATE TABLE IF NOT EXISTS _migrations (name VARCHAR(200) PRIMARY KEY, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
const [rows] = (await c.query("SELECT name FROM _migrations")) as any;
const done = new Set(rows.map((r: any) => r.name));
for (const f of readdirSync("migrations").filter((f) => f.endsWith(".sql")).sort()) {
  if (done.has(f)) continue;
  console.log("applying", f);
  const sql = readFileSync(`migrations/${f}`, "utf8").replace(/^--.*$/gm, "");
  for (const stmt of sql.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await c.query(stmt);
  await c.query("INSERT INTO _migrations (name) VALUES (?)", [f]);
}
await c.end();
console.log("migrations complete");
