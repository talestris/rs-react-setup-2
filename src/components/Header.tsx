import { Link } from '@tanstack/react-router';
import { useTheme } from '../context/ThemeContext';
import { selectTotalCount, useCartStore } from '../store/useCartStore';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const totalCount = useCartStore(selectTotalCount);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand">
          Mini-shop
        </Link>
        <nav className="nav" aria-label="Main navigation">
          <Link to="/" className="nav-link">
            Catalog
          </Link>
          <Link to="/cart" className="nav-link">
            Cart ({totalCount})
          </Link>
        </nav>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          Theme: {theme === 'light' ? 'Light' : 'Dark'}
        </button>
      </div>
    </header>
  );
}
