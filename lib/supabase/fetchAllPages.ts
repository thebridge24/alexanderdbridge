const DEFAULT_PAGE_SIZE = 1000;

interface PageResult<T> {
  data: T[] | null;
  error: { message: string } | null;
}

/**
 * Reads every row of a query by requesting it one page at a time with `.range(from, to)`.
 *
 * Supabase caps a single response (1000 rows by default), so one plain `select()` silently
 * drops rows on a big table. Paging also avoids huge `.in(...)` filters, which overflow
 * the request URL limit (~16KB) once they hold a few hundred ids.
 *
 * `fetchPage` must order its query on stable columns so pages never overlap or skip rows.
 */
export async function fetchAllPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<PageResult<T>>,
  pageSize = DEFAULT_PAGE_SIZE,
): Promise<T[]> {
  const rows: T[] = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await fetchPage(from, from + pageSize - 1);
    if (error) throw new Error(error.message);

    const page = data ?? [];
    rows.push(...page);

    if (page.length < pageSize) return rows;
  }
}
