import { Link } from '@tanstack/react-router';
import { selectTotalCount, selectTotalPrice, useCartStore } from '../store/useCartStore';
import type { CartItem } from '../types/shop';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
}

function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  return (
    <li className="cart-item">
      <img src={item.image} alt={item.title} className="cart-item-image" />
      <div className="cart-item-details">
        <h2>{item.title}</h2>
        <p>${item.price.toFixed(2)} each</p>
      </div>
      <div className="cart-item-controls">
        <button
          type="button"
          aria-label={`Decrease quantity of ${item.title}`}
          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
        >
          -
        </button>
        <span aria-label={`Quantity of ${item.title}`}>{item.quantity}</span>
        <button
          type="button"
          aria-label={`Increase quantity of ${item.title}`}
          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
        >
          +
        </button>
        <button
          type="button"
          className="btn-danger"
          aria-label={`Remove ${item.title}`}
          onClick={() => onRemove(item.id)}
        >
          Remove
        </button>
      </div>
    </li>
  );
}

export function CartPage() {
  const items = useCartStore((state) => state.items);
  const totalCount = useCartStore(selectTotalCount);
  const totalPrice = useCartStore(selectTotalPrice);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  if (items.length === 0) {
    return (
      <section className="cart-page">
        <h1>Cart</h1>
        <p>Your cart is empty</p>
        <Link to="/" className="btn-primary">
          Back to catalog
        </Link>
      </section>
    );
  }
  return (
    <section className="cart-page">
      <div className="cart-page-header">
        <h1>Cart ({totalCount})</h1>
        <button type="button" className="btn-secondary" onClick={clearCart}>
          Clear cart
        </button>
      </div>
      <ul className="cart-list">
        {items.map((item) => (
          <CartItemRow
            key={item.id}
            item={item}
            onUpdateQuantity={updateQuantity}
            onRemove={removeItem}
          />
        ))}
      </ul>
      <p className="cart-total">Total: ${totalPrice.toFixed(2)}</p>
    </section>
  );
}
