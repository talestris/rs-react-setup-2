import type { Character, CharactersResponse, Result } from '../types/character';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<Result<CharactersResponse>> {
  const url = new URL(BASE_URL);
  url.searchParams.set('page', String(page));

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    url.searchParams.set('name', trimmedSearch);
  }

  const response = await fetch(url.toString(), { signal });

  if (response.status === 404) {
    return { kind: 'not-found' };
  }

  if (!response.ok) {
    throw new ApiError(`Failed to load characters (HTTP ${response.status})`, response.status);
  }

  const data: CharactersResponse = await response.json();
  return { kind: 'ok', data };
}

export async function fetchCharacterById(
  id: string,
  signal?: AbortSignal,
): Promise<Result<Character>> {
  const response = await fetch(`${BASE_URL}/${encodeURIComponent(id)}`, { signal });

  if (response.status === 404) {
    return { kind: 'not-found' };
  }

  if (!response.ok) {
    throw new ApiError(`Failed to load character (HTTP ${response.status})`, response.status);
  }

  const data: Character = await response.json();
  return { kind: 'ok', data };
}
