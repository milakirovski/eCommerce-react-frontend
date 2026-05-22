import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { getFeaturedProducts, listProducts } from '../api/products';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import './HomePage.css';

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getFeaturedProducts(), listProducts()])
      .then(([featRes, allRes]) => {
        setFeatured(featRes.data);
        setProducts(allRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="home">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome to ShopDjango</h1>
          <p>Discover our curated collection of products.</p>
          <Link to="/products" className="hero-cta">Browse All Products</Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section">
          <div className="section-container">
            <h2 className="section-title">Featured Products</h2>
            <div className="product-grid">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section-alt">
        <div className="section-container">
          <h2 className="section-title">All Products</h2>
          {products.length === 0 ? (
            <p className="empty-msg">No products available yet.</p>
          ) : (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
