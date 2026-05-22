import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';
import './CartPage.css';

export default function CartPage() {
  const { cart, removeFromCart } = useCart();

  if (!cart) return <Spinner />;

  const isEmpty = cart.products.length === 0;

  return (
    <div className="page-container">
      <h1 className="page-title">Your Cart</h1>

      {isEmpty ? (
        <div className="cart-empty">
          <p>Your cart is empty.</p>
          <Link to="/products" className="btn-primary-link">Browse Products</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.products.map((product) => (
              <div key={product.id} className="cart-item">
                {product.image ? (
                  <img src={product.image} alt={product.title} className="cart-item-image" />
                ) : (
                  <div className="cart-item-image-placeholder" />
                )}
                <div className="cart-item-info">
                  <Link to={`/products/${product.slug}`} className="cart-item-title">
                    {product.title}
                  </Link>
                  {product.is_digital && <span className="digital-tag">Digital</span>}
                </div>
                <div className="cart-item-price">${product.price}</div>
                <button
                  className="cart-item-remove"
                  onClick={() => removeFromCart(product.id)}
                  title="Remove"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${cart.subtotal}</span>
            </div>
            <div className="summary-row">
              <span>Tax (8%)</span>
              <span>${(parseFloat(cart.total) - parseFloat(cart.subtotal)).toFixed(2)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>${cart.total}</span>
            </div>
            <Link to="/checkout" className="checkout-btn">Proceed to Checkout</Link>
          </div>
        </div>
      )}
    </div>
  );
}
