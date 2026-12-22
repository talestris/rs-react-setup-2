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

interface EmptyStateProps {
  page: number;
  search: string;
  onResetSearch: () => void;
  onGoToFirstPage: () => void;
}

function EmptyCatalogState({ page, search, onResetSearch, onGoToFirstPage }: EmptyStateProps) {
  return (
    <div>
      <p>{search ? `No characters found for "${search}".` : `Page ${page} does not exist.`}</p>
      <button
        type="button"
        onClick={search ? onResetSearch : onGoToFirstPage}
        className="btn btn-to-start"
      >
        {search ? 'Reset search' : 'Go to first page'}
      </button>
    </div>
  );
}

export function CatalogContent(props: CatalogContentProps) {
  const { isLoading, outcome, page, search, onRetry, onPageChange } = props;

  if (isLoading) {
    return <output>Loading characters...</output>;
  }

  if (outcome?.status === 'error') {
    return (
      <div role="alert">
        <p>Error: {outcome.message}</p>
        <button type="button" onClick={onRetry} className="btn btn-retry">
          Retry
        </button>
      </div>
    );
  }

  if (outcome?.status === 'not-found') {
    return (
      <EmptyCatalogState
        page={page}
        search={search}
        onResetSearch={props.onResetSearch}
        onGoToFirstPage={props.onGoToFirstPage}
      />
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
