import { useCartStore } from '../store/useCartStore';
import type { Product } from '../types/shop';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const quantity = useCartStore(
    (state) => state.items.find((item) => item.id === product.id)?.quantity ?? 0,
  );
  const addItem = useCartStore((state) => state.addItem);

  return (
    <li className="product-card">
      <img src={product.image} alt={product.title} className="product-image" loading="lazy" />
      <h2 className="product-title">{product.title}</h2>
      <p className="product-price">${product.price.toFixed(2)}</p>
      <div className="product-actions">
        <button type="button" className="btn-primary" onClick={() => addItem(product)}>
          Add to cart
        </button>
        {quantity > 0 && <span className="product-in-cart">In cart: {quantity}</span>}
      </div>
    </li>
  );
}
