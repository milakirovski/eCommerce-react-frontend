import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Order } from '../types';
import { listOrders } from '../api/orders';
import Spinner from '../components/Spinner';
import './OrderListPage.css';

const STATUS_COLOR: Record<string, string> = {
  created: '#888',
  paid: '#1565c0',
  shipped: '#2e7d32',
  refunded: '#c62828',
};

export default function OrderListPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    listOrders()
      .then((res) => setOrders(res.data))
      .catch(() => setError('Failed to load orders.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="page-container">
      <h1 className="page-title">My Orders</h1>
      {error && <p className="error-msg">{error}</p>}
      {!error && orders.length === 0 && (
        <p className="empty-msg">You have no orders yet.</p>
      )}
      <div className="order-list">
        {orders.map((order) => (
          <div key={order.id} className="order-row">
            <div className="order-row-id">
              <Link to={`/orders/${order.order_id}`}>#{order.order_id}</Link>
              <span
                className="order-status"
                style={{ color: STATUS_COLOR[order.status] ?? '#888' }}
              >
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            <div className="order-row-meta">
              <span>{new Date(order.timestamp).toLocaleDateString()}</span>
              <span className="order-row-total">${order.total}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
