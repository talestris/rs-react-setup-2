import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { useCartStore } from '../store/useCartStore';
import { useProductsStore } from '../store/useProductsStore';
import { renderWithRouter } from '../test/renderWithRouter';
import type { Product } from '../types/shop';

const mockProducts: Product[] = [
  { id: 1, title: 'Backpack', price: 59.99, image: 'https://example.com' },
];

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });
  useProductsStore.setState({ products: [], isLoading: false, error: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CatalogPage', () => {
  it('renders fetched products list', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(mockProducts), { status: 200 })),
    );

    await renderWithRouter('/');

    expect(await screen.findByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('$59.99')).toBeInTheDocument();
  });

  it('shows error alert and retries fetching on Retry click', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(mockProducts), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await renderWithRouter('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('500');
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Backpack')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows empty state when API returns empty array', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })));

    await renderWithRouter('/');

    expect(await screen.findByText('No products found')).toBeInTheDocument();
  });
});
