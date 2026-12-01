import { test } from "node:test";
import assert from "node:assert/strict";
import { validateItems, parseSlot, itemSeconds, youTubeId } from "../src/lib/slots";
test("validateItems accepts pictures and videos with their own times", () => {
  const r = validateItems([{ src: "/uploads/a.webp", alt: "Aa", seconds: 8 }, { src: "https://youtu.be/dQw4w9WgXcQ", alt: "Reel", seconds: 90 }]);
  assert.equal(r.error, undefined); assert.deepEqual(r.items.map((x) => [x.type, x.seconds]), [["image", 8], ["youtube", 90]]);
});
test("video time must be 30–120s, picture time 2–120s", () => {
  assert.ok(validateItems([{ src: "https://youtu.be/dQw4w9WgXcQ", alt: "v", seconds: 10 }]).error);
  assert.ok(validateItems([{ src: "https://youtu.be/dQw4w9WgXcQ", alt: "v", seconds: 121 }]).error);
  assert.equal(validateItems([{ src: "https://youtu.be/dQw4w9WgXcQ", alt: "v", seconds: 30 }]).error, undefined);
  assert.ok(validateItems([{ src: "/a.webp", alt: "ab", seconds: 1 }]).error);
  assert.equal(validateItems([{ src: "/a.webp", alt: "ab", seconds: 120 }]).error, undefined);
});
test("defaults, junk and limits", () => {
  assert.equal(validateItems([{ src: "https://youtu.be/dQw4w9WgXcQ", alt: "" }]).items[0].seconds, 60);
  assert.equal(validateItems([{ src: "/a.webp", alt: "ab" }]).items[0].seconds, 5);
  for (const bad of [[{ src: "javascript:alert(1)", alt: "xx" }], [{ src: "//evil.com/a.png", alt: "xx" }], [{ src: "", alt: "xx" }], [{ src: "/a.webp", alt: "" }], "nope"]) assert.ok(validateItems(bad as never).error);
  assert.ok(validateItems(Array.from({ length: 13 }, () => ({ src: "/a.webp", alt: "xx" }))).error);
});
test("itemSeconds clamps and honours legacy interval", () => {
  assert.equal(itemSeconds({ type: "image", src: "/a", alt: "x" }, 9), 9);
  assert.equal(itemSeconds({ type: "youtube", src: "https://youtu.be/dQw4w9WgXcQ", alt: "x", seconds: 5 }), 30);
  assert.equal(itemSeconds({ type: "image", src: "/a", alt: "x", seconds: 999 }), 120);
});
test("parseSlot keeps old data readable", () => {
  const d = parseSlot(JSON.stringify({ mode: "rotate", interval: 7, items: [{ type: "image", src: "/a.webp", alt: "a" }] }));
  assert.equal(d?.interval, 7); assert.equal(d?.items[0].seconds, undefined); assert.ok(youTubeId("https://youtu.be/dQw4w9WgXcQ"));
});

test("uploaded video files are recognised and validated", () => {
  const r = validateItems([{ src: "https://abc123.public.blob.vercel-storage.com/film-x1.mp4", alt: "Behind the scenes", seconds: 45 }]);
  assert.equal(r.error, undefined);
  assert.equal(r.items[0].type, "video");
  assert.ok(validateItems([{ src: "https://abc123.public.blob.vercel-storage.com/film.mp4", alt: "x", seconds: 10 }]).error);
});
