import test from "node:test"; import assert from "node:assert/strict";
import { hashPassword, verifyPassword, totp, verifyTotp, newTotpSecret, sha256 } from "../src/lib/crypto";
import { dedupeKey, enquirySchema } from "../src/lib/enquiry-pure";
test("password hash round-trip", async () => { const h = await hashPassword("correct horse battery"); assert.ok(await verifyPassword("correct horse battery", h)); assert.ok(!(await verifyPassword("wrong", h))); });
test("TOTP matches RFC 6238 vector", () => { assert.equal(totp("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", 59000).slice(-6), "287082"); });
test("TOTP verify accepts current, rejects junk", () => { const s = newTotpSecret(); assert.ok(verifyTotp(s, totp(s))); assert.ok(!verifyTotp(s, "000000") || totp(s) === "000000"); assert.ok(!verifyTotp(s, "abc")); });
test("dedupe key ignores case and whitespace", () => { assert.equal(dedupeKey("A@b.com", "Hello   there"), dedupeKey("a@b.com", "hello there")); });
test("schema rejects honeypot content and bad email", () => { assert.ok(!enquirySchema.safeParse({ name: "Al", email: "x", message: "long enough message", ts: 1 }).success); assert.ok(!enquirySchema.safeParse({ name: "Alice", email: "a@b.com", message: "long enough message", ts: 1, website: "spam" }).success); });
