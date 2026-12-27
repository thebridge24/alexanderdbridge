import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchAllPages } from "../lib/supabase/fetchAllPages";

const table = Array.from({ length: 25 }, (_, i) => i);
const fakePage = async (from: number, to: number) => ({
  data: table.slice(from, to + 1),
  error: null,
});

test("fetchAllPages joins every page and stops on a short page", async () => {
  assert.deepEqual(await fetchAllPages(fakePage, 10), table);
});

test("fetchAllPages handles a row count that is an exact multiple of the page size", async () => {
  const calls: number[] = [];
  const rows = await fetchAllPages(async (from, to) => {
    calls.push(from);
    return { data: table.slice(0, 20).slice(from, to + 1), error: null };
  }, 10);
  assert.equal(rows.length, 20);
  assert.deepEqual(calls, [0, 10, 20]);
});

test("fetchAllPages returns an empty list for an empty table", async () => {
  assert.deepEqual(await fetchAllPages(async () => ({ data: null, error: null }), 10), []);
});

test("fetchAllPages throws the database error", async () => {
  await assert.rejects(
    fetchAllPages(async () => ({ data: null, error: { message: "boom" } })),
    /boom/,
  );
});
