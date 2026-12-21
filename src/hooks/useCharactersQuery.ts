import { useEffect, useState } from 'react';
import { fetchCharacters } from '../api/charactersApi';
import type { CharactersResponse } from '../types/character';
import { isAbortError } from '../utils/isAbortError';

export type FetchOutcome =
  | { status: 'success'; data: CharactersResponse }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

interface QueryState {
  key: string;
  outcome: FetchOutcome;
}

export function useCharactersQuery(page: number, search: string, isPageValid: boolean) {
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${page}|${search}|${retryCount}`;
  const [queryState, setQueryState] = useState<QueryState | null>(null);

  useEffect(() => {
    if (isPageValid) {
      const controller = new AbortController();

      fetchCharacters(page, search, controller.signal)
        .then((result) => {
          const outcome: FetchOutcome =
            result.kind === 'not-found'
              ? { status: 'not-found' }
              : { status: 'success', data: result.data };
          setQueryState({ key: requestKey, outcome });
        })
        .catch((error: unknown) => {
          if (!isAbortError(error)) {
            const message = error instanceof Error ? error.message : 'Unexpected error occurred';
            setQueryState({ key: requestKey, outcome: { status: 'error', message } });
          }
        });

      return () => controller.abort();
    }
  }, [isPageValid, page, search, requestKey]);

  const isLoading = !isPageValid || queryState?.key !== requestKey;
  const outcome = isLoading ? null : queryState.outcome;
  const retry = () => setRetryCount((count) => count + 1);

  return { isLoading, outcome, retry };
}
