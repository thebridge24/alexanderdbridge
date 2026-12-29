import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchInBatches } from "../lib/supabase/fetchInBatches";

const ids = Array.from({ length: 250 }, (_, i) => `id-${i}`);

test("fetchInBatches splits the ids and returns every row in order", async () => {
  const sizes: number[] = [];
  const rows = await fetchInBatches(ids, async (batch) => {
    sizes.push(batch.length);
    return { data: batch, error: null };
  });
  assert.deepEqual(sizes, [100, 100, 50]);
  assert.deepEqual(rows, ids);
});

test("fetchInBatches makes no request for an empty list and surfaces errors", async () => {
  assert.deepEqual(await fetchInBatches([], async () => assert.fail("should not be called")), []);
  await assert.rejects(
    fetchInBatches(ids, async () => ({ data: null, error: { message: "boom" } })),
    /boom/,
  );
});
