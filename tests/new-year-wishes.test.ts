import assert from "node:assert/strict";
import { test } from "node:test";
import { addWish, checkWish, type Wish } from "../lib/newYear/wishes";

test("a normal wish is tidied and accepted", () => {
  assert.deepEqual(checkWish("  Happy   New Year family!  "), { body: "Happy New Year family!" });
});

test("empty, long, linked, phone and rude wishes are refused", () => {
  for (const input of ["   ", "a".repeat(121), "see www.spam.com", "call 0803 123 4567", "you shit", 42]) {
    assert.ok("error" in checkWish(input), `accepted: ${input}`);
  }
});

test("a wish is listed once and only the newest are kept", () => {
  const wish = (id: string): Wish => ({ id, name: "A believer", avatarUrl: null, tier: null, body: "hi" });
  const list = addWish(addWish(addWish([], wish("1"), 2), wish("1"), 2), wish("2"), 2);
  assert.deepEqual(list.map((w) => w.id), ["1", "2"]);
  assert.deepEqual(addWish(list, wish("3"), 2).map((w) => w.id), ["2", "3"]);
});
