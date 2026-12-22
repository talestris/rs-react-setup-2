export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';

export interface CharacterLocationRef {
  name: string;
  url: string;
}

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: string;
  origin: CharacterLocationRef;
  location: CharacterLocationRef;
  image: string;
}

export interface PaginationInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharactersResponse {
  info: PaginationInfo;
  results: Character[];
}

export type Result<T> = { kind: 'ok'; data: T } | { kind: 'not-found' };
