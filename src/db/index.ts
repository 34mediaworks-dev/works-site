import "server-only";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

const g = globalThis as unknown as { _pool?: mysql.Pool };
function pool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  // Hosted MySQL providers (TiDB Cloud, PlanetScale, etc.) require TLS and tend to close
  // long-idle connections; DATABASE_SSL=true plus a modest idle timeout handles both.
  const ssl = process.env.DATABASE_SSL === "true" ? { minVersion: "TLSv1.2" as const, rejectUnauthorized: true } : undefined;
  return (g._pool ??= mysql.createPool({ uri: process.env.DATABASE_URL, connectionLimit: 5, timezone: "Z", idleTimeout: 60_000, ...(ssl ? { ssl } : {}) }));
}
export const db = () => drizzle(pool(), { schema, mode: "default" });
export { schema };
