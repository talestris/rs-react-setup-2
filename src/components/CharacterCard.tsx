import { Link } from 'react-router';
import type { Character } from '../types/character';

interface CharacterCardProps {
  character: Character;
  queryString: string;
}

export function CharacterCard({ character, queryString }: CharacterCardProps) {
  return (
    <article className="character-card">
      <Link to={`/characters/${character.id}?${queryString}`}>
        <img src={character.image} alt="" width={80} height={80} />
        <div>
          <h3>{character.name}</h3>
          <p>
            {character.status} - {character.species}
          </p>
        </div>
      </Link>
    </article>
  );
}
