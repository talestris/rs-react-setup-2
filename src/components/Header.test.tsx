import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { useCartStore } from '../store/useCartStore';
import { useProductsStore } from '../store/useProductsStore';
import { renderWithRouter } from '../test/renderWithRouter';

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  useCartStore.setState({ items: [] });
  useProductsStore.setState({ products: [], isLoading: false, error: null });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Header and CartFlyout', () => {
  it('shows cart count, total price, and toggles theme', async () => {
    const user = userEvent.setup();
    useCartStore.setState({
      items: [{ id: 1, title: 'Mug', price: 15, image: 'https://example.com', quantity: 2 }],
    });

    await renderWithRouter('/');

    expect(screen.getByRole('link', { name: 'Cart (2)' })).toBeInTheDocument();
    expect(screen.getByText('Items: 2')).toBeInTheDocument();
    expect(screen.getByText('Total: $30.00')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View cart' })).toBeInTheDocument();

    const themeButton = screen.getByRole('button', { name: 'Theme: Light' });
    await user.click(themeButton);

    expect(screen.getByRole('button', { name: 'Theme: Dark' })).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
