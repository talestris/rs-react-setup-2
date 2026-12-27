import {
  Outlet,
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import { CartFlyout } from './components/CartFlyout';
import { Header } from './components/Header';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';

function RootLayout() {
  return (
    <div className="app-shell">
      <Header />
      <CartFlyout />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

const rootRoute = createRootRoute({ component: RootLayout });

const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: CatalogPage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPage,
});

export const routeTree = rootRoute.addChildren([catalogRoute, cartRoute]);

export const router = createRouter({ routeTree, history: createHashHistory() });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
