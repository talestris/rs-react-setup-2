import { useEffect } from 'react';
import { ProductCard } from '../components/ProductCard';
import { useProductsStore } from '../store/useProductsStore';

export function CatalogPage() {
  const products = useProductsStore((state) => state.products);
  const isLoading = useProductsStore((state) => state.isLoading);
  const error = useProductsStore((state) => state.error);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return (
    <section className="catalog-page">
      <h1>Catalog</h1>
      {isLoading && <output>Loading products...</output>}
      {error && (
        <div role="alert" className="error-box">
          <p>Error: {error}</p>
          <button type="button" className="btn-secondary" onClick={() => void fetchProducts()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !error && products.length === 0 && <p>No products found</p>}
      {products.length > 0 && (
        <ul className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </section>
  );
}
