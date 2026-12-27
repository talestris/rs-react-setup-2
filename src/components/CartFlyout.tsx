import { Link } from '@tanstack/react-router';
import { selectTotalCount, selectTotalPrice, useCartStore } from '../store/useCartStore';

export function CartFlyout() {
  const totalCount = useCartStore(selectTotalCount);
  const totalPrice = useCartStore(selectTotalPrice);

  return (
    <aside className="cart-flyout" aria-label="Cart summary">
      <div className="cart-flyout-info">
        <span>Items: {totalCount}</span>
        <span>Total: ${totalPrice.toFixed(2)}</span>
      </div>
      <Link to="/cart" className="cart-flyout-link">
        View cart
      </Link>
    </aside>
  );
}
