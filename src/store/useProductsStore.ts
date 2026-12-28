import { create } from 'zustand';
import type { Product } from '../types/shop';

export const PRODUCTS_API_URL = 'https://fakestoreapi.com/products';

export interface ProductsState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
}

export const useProductsStore = create<ProductsState>()((set) => ({
  products: [],
  isLoading: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(PRODUCTS_API_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch products (${response.status})`);
      }
      const data = (await response.json()) as Product[];
      set({ products: data });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load products';
      set({ error: message });
    } finally {
      set({ isLoading: false });
    }
  },
}));
