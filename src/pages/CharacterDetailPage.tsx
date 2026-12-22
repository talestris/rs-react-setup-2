import { Link, useParams, useSearchParams } from 'react-router';
import { useCharacterDetailQuery } from '../hooks/useCharacterDetailQuery';
import { buildCatalogSearchParams, parseCatalogParams } from '../utils/catalogParams';

export function CharacterDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { page, search } = parseCatalogParams(searchParams);
  const { isLoading, outcome, retry } = useCharacterDetailQuery(id);

  const closeTo = `/characters?${buildCatalogSearchParams(page, search).toString()}`;

  return (
    <aside className="detail-panel" aria-label="Character details">
      <Link to={closeTo}>Close</Link>

      {isLoading && <output>Loading character...</output>}

      {outcome?.status === 'error' && (
        <div role="alert">
          <p>Error: {outcome.message}</p>
          <button type="button" onClick={retry} className="btn btn-retry-error">
            Retry
          </button>
        </div>
      )}

      {outcome?.status === 'not-found' && <p>Character not found.</p>}

      {outcome?.status === 'success' && (
        <div>
          <h3>{outcome.data.name}</h3>
          <img src={outcome.data.image} alt="" width={160} height={160} />
          <p>Status: {outcome.data.status}</p>
          <p>Species: {outcome.data.species}</p>
          <p>Gender: {outcome.data.gender}</p>
          <p>Origin: {outcome.data.origin.name}</p>
          <p>Location: {outcome.data.location.name}</p>
        </div>
      )}
    </aside>
  );
}
