const MAX_SEARCH = 100;
const MAX_PAGE = 100_000;

export interface ListQuery {
  query: string;
  page: number;
  limit: number;
}

/**
 * What an address such as `/tales?q=rain&page=2` asks for. The Tales, Venom and
 * Charm pages fill this query on the server and their lists read it, so both use this.
 */
export const listQuery = (read: (name: string) => string | null | undefined): ListQuery => ({
  query: (read('q') || '').trim().slice(0, MAX_SEARCH),
  page: Math.min(MAX_PAGE, Math.max(1, parseInt(read('page') || '', 10) || 1)),
  limit: 10,
});

/** The `searchParams` of a page. */
export type PageAddress = Promise<Record<string, string | string[] | undefined>>;

/** The same from the `searchParams` of a page. */
export async function pageListQuery(searchParams: PageAddress): Promise<ListQuery> {
  const address = await searchParams;
  return listQuery((name) => [address[name]].flat()[0]);
}

/** The part of the address after the path. Empty for the first page without a search. */
export function listSearch(query: string, page: number) {
  const next = new URLSearchParams();
  if (query) next.set('q', query);
  if (page > 1) next.set('page', String(page));
  const text = next.toString();
  return text ? `?${text}` : '';
}
