import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCartStore } from '../store/useCartStore';
import { useProductsStore } from '../store/useProductsStore';
import { renderWithRouter } from '../test/renderWithRouter';

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });
  useProductsStore.setState({ products: [], isLoading: false, error: null });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CartPage', () => {
  it('shows empty message and navigates back to catalog', async () => {
    const user = userEvent.setup();
    const { router } = await renderWithRouter('/cart');

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Back to catalog' }));

    expect(router.state.location.pathname).toBe('/');
  });

  it('updates item quantities, removes items, and clears cart', async () => {
    const user = userEvent.setup();
    useCartStore.setState({
      items: [
        { id: 1, title: 'Mug', price: 10, image: 'https://example.com', quantity: 1 },
        { id: 2, title: 'Cap', price: 20, image: 'https://example.com', quantity: 1 },
      ],
    });

    await renderWithRouter('/cart');

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Mug' }));
    expect(screen.getByLabelText('Quantity of Mug')).toHaveTextContent('2');
    expect(within(screen.getByRole('main')).getByText('Total: $40.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Mug' }));
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Mug' }));
    expect(screen.queryByText('Mug')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear cart' }));
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('removes a specific item via Remove button', async () => {
    const user = userEvent.setup();
    useCartStore.setState({
      items: [{ id: 1, title: 'Mug', price: 10, image: 'https://example.com', quantity: 2 }],
    });

    await renderWithRouter('/cart');
    await user.click(screen.getByRole('button', { name: 'Remove Mug' }));

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });
});
