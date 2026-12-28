import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, it, expect } from 'vitest';
import { useCartStore } from '../store/useCartStore';
import type { Product } from '../types/shop';
import { ProductCard } from './ProductCard';

const product: Product = {
  id: 10,
  title: 'Desk Lamp',
  price: 42.5,
  image: 'https://example.com',
};

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });
});

describe('ProductCard', () => {
  it('renders product info and updates quantity on Add to cart clicks', async () => {
    const user = userEvent.setup();
    render(
      <ul>
        <ProductCard product={product} />
      </ul>,
    );

    expect(screen.getByText('Desk Lamp')).toBeInTheDocument();
    expect(screen.getByText('$42.50')).toBeInTheDocument();
    expect(screen.queryByText(/In cart:/u)).not.toBeInTheDocument();

    const addButton = screen.getByRole('button', { name: 'Add to cart' });
    await user.click(addButton);
    expect(screen.getByText('In cart: 1')).toBeInTheDocument();

    await user.click(addButton);
    expect(screen.getByText('In cart: 2')).toBeInTheDocument();
    expect(useCartStore.getState().items[0]?.quantity).toBe(2);
  });
});
