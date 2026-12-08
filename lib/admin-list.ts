import "server-only";

const ADMIN_QUERY_PAGE_SIZE = 1000;

type AdminPageResult<Row> = {
  data: Row[] | null;
  error: { message: string } | null;
};

export async function getAllAdminRows<Row>(
  loadPage: (
    from: number,
    to: number
  ) => PromiseLike<AdminPageResult<Row>>,
  resourceName = "admin records"
): Promise<Row[]> {
  const rows: Row[] = [];

  for (let from = 0; ; from += ADMIN_QUERY_PAGE_SIZE) {
    const { data, error } = await loadPage(
      from,
      from + ADMIN_QUERY_PAGE_SIZE - 1
    );

    if (error) {
      throw new Error(`Could not load ${resourceName}: ${error.message}`);
    }

    const pageRows = data ?? [];
    rows.push(...pageRows);

    if (pageRows.length < ADMIN_QUERY_PAGE_SIZE) {
      return rows;
    }
  }
}
