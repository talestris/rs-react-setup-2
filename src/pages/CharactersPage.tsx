import { Link, Outlet } from 'react-router';

export function CharactersPage() {
  return (
    <section>
      <h2>Characters</h2>
      <p>Character list placeholder</p>
      <p>
        <Link to="/characters/1?page=1">Open sample character #1</Link>
      </p>
      <Outlet />
    </section>
  );
}
