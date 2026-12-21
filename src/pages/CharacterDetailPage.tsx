import { Link, useParams, useSearchParams } from 'react-router';

export function CharacterDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const queryString = searchParams.toString();
  const closeTo = queryString ? `/characters?${queryString}` : '/characters?page=1';

  return (
    <aside aria-label="Character details">
      <h3>Character details #{id}</h3>
      <p>Detail placeholder</p>
      <Link to={closeTo}>Close</Link>
    </aside>
  );
}
