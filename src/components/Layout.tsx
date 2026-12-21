import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <div>
      <header>
        <h1>Character Catalog</h1>
        <nav aria-label="Main navigation">
          <NavLink to="/characters?page=1">Catalog</NavLink>
          {' | '}
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
