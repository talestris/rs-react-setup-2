import type { FetchOutcome } from '../hooks/useCharactersQuery';
import { CharacterList } from './CharacterList';
import { Pagination } from './Pagination';

interface CatalogContentProps {
  isLoading: boolean;
  outcome: FetchOutcome | null;
  page: number;
  search: string;
  onRetry: () => void;
  onResetSearch: () => void;
  onGoToFirstPage: () => void;
  onPageChange: (nextPage: number) => void;
}

export function CatalogContent({
  isLoading,
  outcome,
  page,
  search,
  onRetry,
  onResetSearch,
  onGoToFirstPage,
  onPageChange,
}: CatalogContentProps) {
  if (isLoading) {
    return <output>Loading characters...</output>;
  }

  if (outcome?.status === 'error') {
    return (
      <div role="alert">
        <p>Error: {outcome.message}</p>
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (outcome?.status === 'not-found') {
    return (
      <div>
        <p>{search ? `No characters found for "${search}".` : `Page ${page} does not exist.`}</p>
        <button type="button" onClick={search ? onResetSearch : onGoToFirstPage}>
          {search ? 'Reset search' : 'Go to first page'}
        </button>
      </div>
    );
  }

  if (outcome?.status === 'success') {
    return (
      <>
        <CharacterList characters={outcome.data.results} page={page} search={search} />
        <Pagination
          currentPage={page}
          totalPages={outcome.data.info.pages}
          onPageChange={onPageChange}
        />
      </>
    );
  }
  return null;
}
