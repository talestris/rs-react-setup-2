import type { Character } from '../types/character';
import { buildCatalogSearchParams } from '../utils/catalogParams';
import { CharacterCard } from './CharacterCard';

interface CharacterListProps {
  characters: Character[];
  page: number;
  search: string;
}

export function CharacterList({ characters, page, search }: CharacterListProps) {
  const queryString = buildCatalogSearchParams(page, search).toString();

  return (
    <ul className="character-list">
      {characters.map((character) => (
        <li key={character.id}>
          <CharacterCard character={character} queryString={queryString} />
        </li>
      ))}
    </ul>
  );
}
