import { buildCatalogSearchParams, parseCatalogParams } from './catalogParams';

describe('parseCatalogParams', () => {
  it('parses valid page and search parameters', () => {
    const params = new URLSearchParams('page=2&search=rick');

    expect(parseCatalogParams(params)).toEqual({
      page: 2,
      search: 'rick',
      isPageValid: true,
    });
  });

  it('defaults to page 1 with isPageValid false when page is missing', () => {
    const params = new URLSearchParams('search=morty');

    expect(parseCatalogParams(params)).toEqual({
      page: 1,
      search: 'morty',
      isPageValid: false,
    });
  });

  it.each(['abc', '0', '-1', '01', '1.5'])('marks invalid page "%s" as invalid', (rawPage) => {
    const params = new URLSearchParams(`page=${rawPage}`);

    expect(parseCatalogParams(params)).toEqual({
      page: 1,
      search: '',
      isPageValid: false,
    });
  });

  it('trims whitespace around search parameter', () => {
    const params = new URLSearchParams('page=3&search=%20%20summer%20%20');

    expect(parseCatalogParams(params)).toEqual({
      page: 3,
      search: 'summer',
      isPageValid: true,
    });
  });
});

describe('buildCatalogSearchParams', () => {
  it('omits search when query is empty', () => {
    const result = buildCatalogSearchParams(2, '');
    expect(result.toString()).toBe('page=2');
  });

  it('includes trimmed search alongside page', () => {
    const result = buildCatalogSearchParams(1, '  rick  ');
    expect(result.toString()).toBe('page=1&search=rick');
  });
});
