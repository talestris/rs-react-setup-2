import { useEffect, useState } from 'react';
import { fetchCharacterById } from '../api/charactersApi';
import type { Character } from '../types/character';
import { isAbortError } from '../utils/isAbortError';

export type DetailOutcome =
  | { status: 'success'; data: Character }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

interface DetailQueryState {
  key: string;
  outcome: DetailOutcome;
}

export function useCharacterDetailQuery(id: string | undefined) {
  const [retryCount, setRetryCount] = useState(0);
  const requestKey = `${id ?? ''}|${retryCount}`;
  const [queryState, setQueryState] = useState<DetailQueryState | null>(null);

  useEffect(() => {
    if (id) {
      const controller = new AbortController();

      fetchCharacterById(id, controller.signal)
        .then((result) => {
          const outcome: DetailOutcome =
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
  }, [id, requestKey]);

  const isLoading = Boolean(id) && queryState?.key !== requestKey;
  const outcome = isLoading ? null : (queryState?.outcome ?? null);
  const retry = () => setRetryCount((count) => count + 1);

  return { isLoading, outcome, retry };
}
