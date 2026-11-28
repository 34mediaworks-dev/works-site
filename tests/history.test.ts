import { test } from "node:test";
import assert from "node:assert/strict";
import { diffSnaps, flatten, sameSnap, changeKind } from "../src/lib/history-pure";
test("diff shows only changed fields, hides ids and dates", () => {
  const d = diffSnaps("project", { id: 1, title: "A", published: true, sortOrder: 0, createdAt: "x" }, { id: 1, title: "B", published: false, sortOrder: 0, createdAt: "y" });
  assert.deepEqual(d.map((x) => [x.field, x.before, x.after]), [["title", "A", "B"], ["published", "yes", "no"]]);
});
test("created and deleted show every field", () => {
  assert.equal(diffSnaps("setting", null, { key: "email", value: "a@b.co" }).length, 2);
  assert.equal(diffSnaps("setting", { key: "email", value: "a@b.co" }, null).length, 2);
  assert.equal(changeKind(null, {}), "created"); assert.equal(changeKind({}, null), "deleted"); assert.equal(changeKind({}, {}), "edited");
});
test("sameSnap ignores timestamps and key order", () => {
  assert.ok(sameSnap({ a: 1, b: 2, createdAt: "x" }, { b: 2, a: 1, createdAt: "y" })); assert.ok(!sameSnap({ a: 1 }, { a: 2 })); assert.ok(sameSnap(null, null)); assert.ok(!sameSnap(null, {}));
});
test("media-slot changes are shown as readable pictures/videos with times", () => {
  const v = JSON.stringify({ mode: "rotate", interval: 5, items: [{ type: "image", src: "/a.webp", alt: "Aa", seconds: 8 }, { type: "youtube", src: "https://youtu.be/dQw4w9WgXcQ", alt: "Reel", seconds: 90 }] });
  const f = flatten("content_block", { key: "slot.home.hero.left", value: v });
  assert.equal(f["how shown"], "rotating through all"); assert.match(f.items, /Picture: \/a\.webp — “Aa” — 8s/); assert.match(f.items, /Video: .*dQw4w9WgXcQ — “Reel” — 90s/);
  const d = diffSnaps("content_block", { key: "slot.x", value: v }, null);
  assert.ok(d.some((x) => x.field === "items"));
});
