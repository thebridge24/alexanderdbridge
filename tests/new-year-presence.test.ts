import assert from "node:assert/strict";
import { test } from "node:test";
import { PRESENCE_TTL_MS, summarize, type Viewer } from "../lib/newYear/presence";

test("counts everyone still here and shows only signed-in faces", () => {
  const now = 1_000_000;
  const viewers = new Map<string, Viewer>([
    ["guest", { name: null, avatarUrl: null, seenAt: now }],
    ["ada", { name: "Ada", avatarUrl: null, seenAt: now }],
    ["gone", { name: "Gone", avatarUrl: null, seenAt: now - PRESENCE_TTL_MS - 1 }],
  ]);
  assert.deepEqual(summarize(viewers, now), { count: 2, faces: [{ name: "Ada", avatarUrl: null }] });
  assert.equal(viewers.has("gone"), false);
});
