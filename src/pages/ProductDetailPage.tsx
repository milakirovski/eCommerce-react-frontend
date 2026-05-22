import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Product } from '../types';
import { getProduct } from '../api/products';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';
import './ProductDetailPage.css';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!slug) return;
    getProduct(slug)
      .then((res) => setProduct(res.data))
      .catch(() => navigate('/404'))
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  const handleAddToCart = async () => {
    if (!product) return;
    await addToCart(product.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <Spinner />;
  if (!product) return null;

  return (
    <div className="page-container">
      <div className="product-detail">
        <div className="product-detail-image">
          {product.image ? (
            <img src={product.image} alt={product.title} />
          ) : (
            <div className="product-detail-no-image">No Image</div>
          )}
        </div>
        <div className="product-detail-info">
          <div className="product-detail-badges">
            {product.featured && <span className="badge">Featured</span>}
            {product.is_digital && <span className="badge digital">Digital</span>}
          </div>
          <h1>{product.title}</h1>
          <p className="product-detail-price">${product.price}</p>
          <p className="product-detail-description">{product.description}</p>
          <button
            className={`btn-add-cart ${added ? 'added' : ''}`}
            onClick={handleAddToCart}
          >
            {added ? 'Added to Cart!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
