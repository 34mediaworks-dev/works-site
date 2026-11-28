import { test } from "node:test";
import assert from "node:assert/strict";
import { isEmail, isPhone, isSlug, isHttpsUrl, isImageRef, isVideoLink, isInstagramUrl, sniffImage, parseTags, isDuplicateKeyError } from "../src/lib/validate";

test("email", () => { assert.ok(isEmail("a@b.co")); for (const x of ["", "a@b", "a b@c.com", "@x.com", "a@.com"]) assert.ok(!isEmail(x), x); });
test("phone", () => { assert.ok(isPhone("+91 96867 80337")); for (const x of ["abc", "123", "+1234567890123456789", "12-34"]) assert.ok(!isPhone(x), x); });
test("slug", () => { assert.ok(isSlug("my-project-2")); for (const x of ["My-Project", "a--b", "-a", "a_b", ""]) assert.ok(!isSlug(x), x); });
test("https url", () => { assert.ok(isHttpsUrl("https://calendly.com/works34")); for (const x of ["http://a.com", "javascript:alert(1)", "https://localhost", "https://u:p@a.com", "ftp://a.com", "nope"]) assert.ok(!isHttpsUrl(x), x); });
test("image ref", () => { for (const x of ["/uploads/a.webp", "/images/x.webp", "https://x.blob.vercel-storage.com/a.png"]) assert.ok(isImageRef(x), x); for (const x of ["//evil.com/a.png", "/../etc/passwd", "javascript:x", "/a b.png", "uploads/a.png", "http://a.com/a.png"]) assert.ok(!isImageRef(x), x); });
test("video + instagram", () => { assert.ok(isVideoLink("https://www.youtube.com/watch?v=dQw4w9WgXcQ")); assert.ok(isVideoLink("https://youtu.be/dQw4w9WgXcQ")); assert.ok(isVideoLink("https://vimeo.com/123")); assert.ok(!isVideoLink("https://evil.com/v.mp4")); assert.ok(!isVideoLink("http://youtube.com/x")); assert.ok(isInstagramUrl("https://www.instagram.com/framestalks.works")); assert.ok(!isInstagramUrl("https://instagram.com.evil.com/x")); });
test("sniffImage reads real bytes", () => {
  assert.equal(sniffImage(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0])), "image/jpeg");
  assert.equal(sniffImage(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), "image/png");
  assert.equal(sniffImage(Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])), "image/gif");
  assert.equal(sniffImage(Buffer.from("RIFF\0\0\0\0WEBP")), "image/webp");
  assert.equal(sniffImage(Buffer.from("<svg onload=alert(1)>")), null);
  assert.equal(sniffImage(Buffer.from("%PDF-1.4")), null);
});
test("tags", () => { assert.deepEqual(parseTags("a, b ,a,,c").tags, ["a", "b", "c"]); assert.ok(parseTags(Array.from({ length: 13 }, (_, i) => "t" + i).join(",")).error); assert.ok(parseTags("x".repeat(41)).error); });
test("duplicate key detection through wrapped errors", () => {
  assert.ok(isDuplicateKeyError({ code: "ER_DUP_ENTRY" })); assert.ok(isDuplicateKeyError(new Error("Failed query", { cause: { errno: 1062 } })));
  assert.ok(!isDuplicateKeyError(new Error("connection lost"))); assert.ok(!isDuplicateKeyError(null));
});
import { parseNumbers, parseLines } from "../src/lib/validate";
test("numbers strip parsing", () => {
  assert.deepEqual(parseNumbers("60+ | Projects\n06 | Years of creative experience").rows, [["60+", "Projects"], ["06", "Years of creative experience"]]);
  assert.ok(parseNumbers("Projects only").error); assert.ok(parseNumbers("").error); assert.ok(parseNumbers(Array.from({ length: 7 }, (_, i) => `${i} | x`).join("\n")).error);
  assert.ok(parseNumbers("this-number-is-too-long | x").error);
});
test("expertise lines", () => {
  assert.deepEqual(parseLines("a\n\nb\na", 12, 80).lines, ["a", "b"]);
  assert.ok(parseLines("", 12, 80).error); assert.ok(parseLines("x".repeat(81), 12, 80).error); assert.ok(parseLines(Array.from({ length: 13 }, (_, i) => "l" + i).join("\n"), 12, 80).error);
});
