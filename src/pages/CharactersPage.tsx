import { useEffect } from 'react';
import { Outlet, useSearchParams } from 'react-router';
import { CatalogContent } from '../components/CatalogContent';
import { SearchBar } from '../components/SearchBar';
import { useCharactersQuery } from '../hooks/useCharactersQuery';
import { buildCatalogSearchParams, parseCatalogParams } from '../utils/catalogParams';

export function CharactersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { page, search, isPageValid } = parseCatalogParams(searchParams);
  const { isLoading, outcome, retry } = useCharactersQuery(page, search, isPageValid);

  useEffect(() => {
    if (!isPageValid) {
      setSearchParams(buildCatalogSearchParams(1, search), { replace: true });
    }
  }, [isPageValid, search, setSearchParams]);

  return (
    <div className="catalog-layout">
      <section className="catalog-main">
        <h2 className="catalog-title">Characters</h2>
        <SearchBar
          key={search}
          initialSearch={search}
          onSearchSubmit={(next) => setSearchParams(buildCatalogSearchParams(1, next))}
        />
        <CatalogContent
          isLoading={isLoading}
          outcome={outcome}
          page={page}
          search={search}
          onRetry={retry}
          onResetSearch={() => setSearchParams(buildCatalogSearchParams(1, ''))}
          onGoToFirstPage={() => setSearchParams(buildCatalogSearchParams(1, search))}
          onPageChange={(nextPage) => setSearchParams(buildCatalogSearchParams(nextPage, search))}
        />
      </section>
      <Outlet />
    </div>
  );
}
