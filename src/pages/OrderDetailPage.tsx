import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Order } from '../types';
import { getOrder } from '../api/orders';
import Spinner from '../components/Spinner';
import './OrderDetailPage.css';

const STATUS_LABELS: Record<string, string> = {
  created: 'Created – Awaiting payment',
  paid: 'Paid – Preparing shipment',
  shipped: 'Shipped',
  refunded: 'Refunded',
};

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    getOrder(orderId)
      .then((res) => setOrder(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <Spinner />;
  if (!order) return <div className="page-container"><p>Order not found.</p></div>;

  return (
    <div className="page-container">
      <Link to="/orders" className="back-link">&larr; Back to Orders</Link>
      <h1 className="page-title">Order #{order.order_id}</h1>

      <div className="order-detail-grid">
        <div className="order-detail-section">
          <h2>Status</h2>
          <p className={`order-detail-status status-${order.status}`}>
            {STATUS_LABELS[order.status] ?? order.status}
          </p>
          <p className="order-detail-date">
            Placed on {new Date(order.timestamp).toLocaleDateString()}
          </p>
        </div>

        {order.shipping_address && (
          <div className="order-detail-section">
            <h2>Shipping Address</h2>
            <address>
              {order.shipping_address.name && <div>{order.shipping_address.name}</div>}
              <div>{order.shipping_address.address_line_1}</div>
              {order.shipping_address.address_line_2 && (
                <div>{order.shipping_address.address_line_2}</div>
              )}
              <div>
                {order.shipping_address.city}, {order.shipping_address.state}{' '}
                {order.shipping_address.postal_code}
              </div>
              <div>{order.shipping_address.country}</div>
            </address>
          </div>
        )}

        <div className="order-detail-section full-width">
          <h2>Items</h2>
          <div className="order-detail-items">
            {order.cart.products.map((product) => (
              <div key={product.id} className="order-detail-item">
                <Link to={`/products/${product.slug}`}>{product.title}</Link>
                <span>${product.price}</span>
              </div>
            ))}
          </div>
          <div className="order-detail-totals">
            <div className="totals-row">
              <span>Subtotal</span>
              <span>${order.cart.subtotal}</span>
            </div>
            <div className="totals-row">
              <span>Shipping</span>
              <span>${order.shipping_total}</span>
            </div>
            <div className="totals-row total">
              <span>Total</span>
              <span>${order.total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
