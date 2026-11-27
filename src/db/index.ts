import "server-only";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

const g = globalThis as unknown as { _pool?: mysql.Pool };
function pool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  return (g._pool ??= mysql.createPool({ uri: process.env.DATABASE_URL, connectionLimit: 5, timezone: "Z" }));
}
export const db = () => drizzle(pool(), { schema, mode: "default" });
export { schema };
