export interface CatalogQuery {
  page: number;
  search: string;
  isPageValid: boolean;
}

export function parseCatalogParams(searchParams: URLSearchParams): CatalogQuery {
  const rawPage = searchParams.get('page');
  const search = (searchParams.get('search') ?? '').trim();

  if (rawPage === null || !/^[1-9]\d*$/u.test(rawPage)) {
    return {
      page: 1,
      search,
      isPageValid: false,
    };
  }

  return {
    page: Number(rawPage),
    search,
    isPageValid: true,
  };
}

export function buildCatalogSearchParams(page: number, search: string): URLSearchParams {
  const next = new URLSearchParams();
  next.set('page', String(page));

  const trimmed = search.trim();
  if (trimmed) {
    next.set('search', trimmed);
  }

  return next;
}
