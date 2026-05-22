import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addToCart } = useCart();

  return (
    <div className="product-card">
      <Link to={`/products/${product.slug}`} className="product-card-image-link">
        {product.image ? (
          <img src={product.image} alt={product.title} className="product-card-image" />
        ) : (
          <div className="product-card-image-placeholder">No Image</div>
        )}
        {product.featured && <span className="product-badge">Featured</span>}
        {product.is_digital && <span className="product-badge digital">Digital</span>}
      </Link>
      <div className="product-card-body">
        <Link to={`/products/${product.slug}`} className="product-card-title">
          {product.title}
        </Link>
        <p className="product-card-price">${product.price}</p>
        <button
          className="product-card-btn"
          onClick={() => addToCart(product.id)}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
