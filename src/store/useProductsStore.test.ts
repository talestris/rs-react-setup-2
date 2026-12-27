import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import type { Product } from '../types/shop';
import { PRODUCTS_API_URL, useProductsStore } from './useProductsStore';

const sampleProducts: Product[] = [
  { id: 1, title: 'Shirt', price: 25, image: 'https://example.com' },
];

beforeEach(() => {
  useProductsStore.setState({ products: [], isLoading: false, error: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useProductsStore', () => {
  it('loads products and toggles isLoading state', async () => {
    let resolveResponse!: (value: Response) => void;
    const pendingFetch = new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    });
    const fetchMock = vi.fn(() => pendingFetch);
    vi.stubGlobal('fetch', fetchMock);

    const promise = useProductsStore.getState().fetchProducts();
    expect(useProductsStore.getState().isLoading).toBe(true);

    resolveResponse(new Response(JSON.stringify(sampleProducts), { status: 200 }));
    await promise;

    expect(fetchMock).toHaveBeenCalledWith(PRODUCTS_API_URL);
    expect(useProductsStore.getState()).toMatchObject({
      products: sampleProducts,
      isLoading: false,
      error: null,
    });
  });

  it('sets error when response status is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })));

    await useProductsStore.getState().fetchProducts();

    expect(useProductsStore.getState().isLoading).toBe(false);
    expect(useProductsStore.getState().products).toEqual([]);
    expect(useProductsStore.getState().error).toContain('500');
  });

  it('sets error when fetch rejects with network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')));

    await useProductsStore.getState().fetchProducts();

    expect(useProductsStore.getState().isLoading).toBe(false);
    expect(useProductsStore.getState().error).toBe('Network down');
  });
});
