import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import type { Product } from '../types';
import Spinner from '../components/Spinner';
import './LibraryPage.css';

export default function LibraryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get<Product[]>('/library/')
      .then((res) => setProducts(res.data))
      .catch(() => setError('Failed to load your library.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="page-container">
      <h1 className="page-title">My Library</h1>
      <p className="library-subtitle">Your purchased digital products.</p>
      {error && <p className="error-msg">{error}</p>}
      {!error && products.length === 0 && (
        <div className="library-empty">
          <p>No digital products yet.</p>
          <Link to="/products" className="btn-primary-link">Browse Products</Link>
        </div>
      )}
      <div className="library-list">
        {products.map((product) => (
          <div key={product.id} className="library-item">
            <div className="library-item-info">
              <h3>{product.title}</h3>
              <p>{product.description.slice(0, 100)}...</p>
            </div>
            <Link
              to={`/products/${product.slug}`}
              className="library-download-btn"
            >
              Download
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
