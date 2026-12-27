import { RouterProvider, createMemoryHistory, createRouter } from '@tanstack/react-router';
import { render } from '@testing-library/react';
import { ThemeProvider } from '../context/ThemeContext';
import { routeTree } from '../router';

export async function renderWithRouter(initialPath = '/') {
  const history = createMemoryHistory({ initialEntries: [initialPath] });
  const testRouter = createRouter({ routeTree, history });
  window.scrollTo = () => {};
  await testRouter.load();

  const view = render(
    <ThemeProvider>
      <RouterProvider router={testRouter} />
    </ThemeProvider>,
  );
  return { ...view, router: testRouter };
}
