import { useEffect, useState } from 'react';
import type { Product } from '../types';
import { listProducts } from '../api/products';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import './ProductListPage.css';

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    listProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setError('Failed to load products.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="page-container">
      <h1 className="page-title">All Products</h1>
      {error && <p className="error-msg">{error}</p>}
      {!error && products.length === 0 && (
        <p className="empty-msg">No products found.</p>
      )}
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
