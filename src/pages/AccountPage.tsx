import { useState, useEffect, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { listOrders } from '../api/orders';
import type { Order } from '../types';
import './AccountPage.css';

const STATUS_COLOR: Record<string, string> = {
  created: '#888',
  paid: '#1565c0',
  shipped: '#2e7d32',
  refunded: '#c62828',
};

export default function AccountPage() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  useEffect(() => {
    listOrders()
      .then((res) => setOrders(res.data))
      .catch(() => setOrdersError('Failed to load orders.'))
      .finally(() => setOrdersLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await client.patch('/auth/me/', { full_name: fullName });
      setSuccess('Profile updated.');
    } catch {
      setError('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">My Account</h1>

      <div className="account-card">
        <div className="account-info">
          <p><strong>Email:</strong> {user?.email}</p>
        </div>

        <form onSubmit={handleSubmit} className="account-form">
          <h2>Edit Profile</h2>
          {success && <div className="form-success">{success}</div>}
          {error && <div className="form-error">{error}</div>}
          <label>
            Full Name
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="account-orders">
        <div className="account-orders-header">
          <h2>My Orders</h2>
          <Link to="/orders">View all</Link>
        </div>

        {ordersLoading && <p className="orders-status">Loading orders…</p>}
        {ordersError && <p className="orders-status orders-error">{ordersError}</p>}
        {!ordersLoading && !ordersError && orders.length === 0 && (
          <p className="orders-status">You have no orders yet.</p>
        )}

        <div className="account-order-list">
          {orders.map((order) => (
            <div key={order.id} className="account-order-row">
              <div className="account-order-id">
                <Link to={`/orders/${order.order_id}`}>#{order.order_id}</Link>
                <span
                  className="account-order-status"
                  style={{ color: STATUS_COLOR[order.status] ?? '#888' }}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
              <div className="account-order-meta">
                <span>{new Date(order.timestamp).toLocaleDateString()}</span>
                <span className="account-order-total">${order.total}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
