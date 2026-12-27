import { beforeEach, describe, it, expect } from 'vitest';
import type { Product } from '../types/shop';
import { CART_STORAGE_KEY, selectTotalCount, selectTotalPrice, useCartStore } from './useCartStore';

const mockMug: Product = {
  id: 1,
  title: 'Coffee Mug',
  price: 19.99,
  image: 'https://example.com',
};

const mockBook: Product = {
  id: 2,
  title: 'React Guide',
  price: 10.5,
  image: 'https://example.com',
};

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });
});

describe('useCartStore actions', () => {
  it('adds new items and increments quantity for existing items', () => {
    useCartStore.getState().addItem(mockMug);
    useCartStore.getState().addItem(mockMug);
    useCartStore.getState().addItem(mockBook);

    const { items } = useCartStore.getState();

    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({ ...mockMug, quantity: 2 });
    expect(items[1]).toEqual({ ...mockBook, quantity: 1 });
  });

  it('updates quantity, removes item when quantity <= 0, and ignores unknown id', () => {
    useCartStore.getState().addItem(mockMug);
    useCartStore.getState().updateQuantity(mockMug.id, 4);
    expect(useCartStore.getState().items[0]?.quantity).toBe(4);

    useCartStore.getState().updateQuantity(999, 2);
    expect(useCartStore.getState().items).toHaveLength(1);

    useCartStore.getState().updateQuantity(mockMug.id, 0);
    expect(useCartStore.getState().items).toHaveLength(0);

    useCartStore.getState().addItem(mockBook);
    useCartStore.getState().updateQuantity(mockBook.id, -3);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('removes item by id and clears the entire cart', () => {
    useCartStore.getState().addItem(mockMug);
    useCartStore.getState().addItem(mockBook);
    useCartStore.getState().removeItem(mockMug.id);

    expect(useCartStore.getState().items).toEqual([{ ...mockBook, quantity: 1 }]);

    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toEqual([]);
  });
});

describe('useCartStore selectors and persistence', () => {
  it('calculates totalCount and rounded totalPrice', () => {
    useCartStore.getState().addItem(mockMug);
    useCartStore.getState().updateQuantity(mockMug.id, 3);
    useCartStore.getState().addItem(mockBook);

    const state = useCartStore.getState();
    expect(selectTotalCount(state)).toBe(4);
    expect(selectTotalPrice(state)).toBe(70.47);
  });

  it('persists only items to localStorage and rehydrates them', async () => {
    useCartStore.getState().addItem(mockMug);
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    expect(saved).not.toBeNull();

    const parsed = JSON.parse(saved ?? '{}') as { state: Record<string, unknown> };
    expect(Object.keys(parsed.state)).toEqual(['items']);

    useCartStore.setState({ items: [] });
    localStorage.setItem(CART_STORAGE_KEY, saved ?? '');
    await useCartStore.persist.rehydrate();

    expect(useCartStore.getState().items).toEqual([{ ...mockMug, quantity: 1 }]);
  });
});
