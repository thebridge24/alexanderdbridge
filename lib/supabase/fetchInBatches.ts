// 100 uuids is about 4KB of URL, well under the ~16KB limit.
const DEFAULT_BATCH_SIZE = 100;

interface BatchResult<T> {
  data: T[] | null;
  error: { message: string } | null;
}

/**
 * Runs an `.in(column, ids)` query in small batches and joins the rows.
 * One `.in()` with a few hundred ids overflows the request URL limit (UND_ERR_HEADERS_OVERFLOW).
 */
export async function fetchInBatches<T>(
  ids: string[],
  fetchBatch: (batch: string[]) => PromiseLike<BatchResult<T>>,
  batchSize = DEFAULT_BATCH_SIZE,
): Promise<T[]> {
  const batches: string[][] = [];
  for (let start = 0; start < ids.length; start += batchSize) {
    batches.push(ids.slice(start, start + batchSize));
  }

  const results = await Promise.all(batches.map((batch) => fetchBatch(batch)));
  return results.flatMap(({ data, error }) => {
    if (error) throw new Error(error.message);
    return data ?? [];
  });
}
