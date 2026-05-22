import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Address } from '../types';
import { listAddresses, createAddress } from '../api/addresses';
import { checkout } from '../api/orders';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';
import './CheckoutPage.css';

type Step = 'address' | 'payment' | 'confirm';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, refresh } = useCart();
  const [step, setStep] = useState<Step>('address');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [shippingId, setShippingId] = useState<number | null>(null);
  const [billingId, setBillingId] = useState<number | null>(null);
  const [showNewAddress, setShowNewAddress] = useState(false);

  const [newAddr, setNewAddr] = useState({
    name: '', address_line_1: '', address_line_2: '',
    city: '', state: '', postal_code: '', country: 'United States of America',
    address_type: 'shipping' as 'shipping' | 'billing', nickname: '',
  });

  useEffect(() => {
    listAddresses()
      .then((res) => {
        setAddresses(res.data);
        const shipping = res.data.find((a) => a.address_type === 'shipping');
        const billing = res.data.find((a) => a.address_type === 'billing');
        if (shipping) setShippingId(shipping.id);
        if (billing) setBillingId(billing.id);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleAddAddress = async (e: FormEvent) => {
    e.preventDefault();
    const res = await createAddress(newAddr);
    setAddresses((prev) => [...prev, res.data]);
    if (res.data.address_type === 'shipping') setShippingId(res.data.id);
    else setBillingId(res.data.id);
    setShowNewAddress(false);
  };

  const handlePlaceOrder = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await checkout({
        shipping_address_id: shippingId ?? undefined,
        billing_address_id: billingId ?? undefined,
      });
      await refresh();
      navigate(`/orders/${res.data.order_id}`);
    } catch {
      setError('Checkout failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !cart) return <Spinner />;

  const shippingAddresses = addresses.filter((a) => a.address_type === 'shipping');
  const billingAddresses = addresses.filter((a) => a.address_type === 'billing');

  return (
    <div className="page-container">
      <h1 className="page-title">Checkout</h1>

      <div className="checkout-layout">
        <div className="checkout-main">
          <div className="checkout-steps">
            {(['address', 'payment', 'confirm'] as Step[]).map((s, i) => (
              <div key={s} className={`step ${step === s ? 'active' : ''}`}>
                <span className="step-number">{i + 1}</span>
                <span className="step-label">{s.charAt(0).toUpperCase() + s.slice(1)}</span>
              </div>
            ))}
          </div>

          {step === 'address' && (
            <div className="checkout-section">
              <h2>Shipping Address</h2>
              {shippingAddresses.map((a) => (
                <label key={a.id} className="address-option">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingId === a.id}
                    onChange={() => setShippingId(a.id)}
                  />
                  <span>{a.address_line_1}, {a.city}, {a.state} {a.postal_code}</span>
                </label>
              ))}

              <h2 style={{ marginTop: '1.5rem' }}>Billing Address</h2>
              {billingAddresses.map((a) => (
                <label key={a.id} className="address-option">
                  <input
                    type="radio"
                    name="billing"
                    checked={billingId === a.id}
                    onChange={() => setBillingId(a.id)}
                  />
                  <span>{a.address_line_1}, {a.city}, {a.state} {a.postal_code}</span>
                </label>
              ))}

              <button
                className="btn-outline"
                onClick={() => setShowNewAddress(!showNewAddress)}
              >
                + Add New Address
              </button>

              {showNewAddress && (
                <form onSubmit={handleAddAddress} className="new-address-form">
                  <div className="form-row">
                    <label>
                      Type
                      <select
                        value={newAddr.address_type}
                        onChange={(e) => setNewAddr({ ...newAddr, address_type: e.target.value as 'shipping' | 'billing' })}
                      >
                        <option value="shipping">Shipping</option>
                        <option value="billing">Billing</option>
                      </select>
                    </label>
                    <label>
                      Name
                      <input value={newAddr.name} onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })} />
                    </label>
                  </div>
                  <label>
                    Address Line 1
                    <input required value={newAddr.address_line_1} onChange={(e) => setNewAddr({ ...newAddr, address_line_1: e.target.value })} />
                  </label>
                  <label>
                    Address Line 2
                    <input value={newAddr.address_line_2} onChange={(e) => setNewAddr({ ...newAddr, address_line_2: e.target.value })} />
                  </label>
                  <div className="form-row">
                    <label>City<input required value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} /></label>
                    <label>State<input required value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} /></label>
                    <label>Postal Code<input required value={newAddr.postal_code} onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })} /></label>
                  </div>
                  <label>
                    Country
                    <input required value={newAddr.country} onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })} />
                  </label>
                  <button type="submit" className="btn-primary-sm">Save Address</button>
                </form>
              )}

              <button
                className="btn-next"
                onClick={() => setStep('payment')}
                disabled={!shippingId && !cart.products.every((p) => p.is_digital)}
              >
                Continue to Payment
              </button>
            </div>
          )}

          {step === 'payment' && (
            <div className="checkout-section">
              <h2>Payment</h2>
              <p className="payment-note">
                Payment is handled via Stripe. In the full implementation, the Stripe
                card element will appear here. For now, proceed to confirm.
              </p>
              <div className="step-buttons">
                <button className="btn-outline" onClick={() => setStep('address')}>Back</button>
                <button className="btn-next" onClick={() => setStep('confirm')}>Review Order</button>
              </div>
            </div>
          )}

          {step === 'confirm' && (
            <div className="checkout-section">
              <h2>Confirm Order</h2>
              {error && <div className="form-error">{error}</div>}
              <p>Please review your order summary and place your order.</p>
              <div className="step-buttons">
                <button className="btn-outline" onClick={() => setStep('payment')}>Back</button>
                <button
                  className="btn-place-order"
                  onClick={handlePlaceOrder}
                  disabled={submitting}
                >
                  {submitting ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="checkout-summary">
          <h2>Order Summary</h2>
          {cart.products.map((p) => (
            <div key={p.id} className="summary-item">
              <span>{p.title}</span>
              <span>${p.price}</span>
            </div>
          ))}
          <div className="summary-divider" />
          <div className="summary-totals">
            <div className="totals-row"><span>Subtotal</span><span>${cart.subtotal}</span></div>
            <div className="totals-row total"><span>Total (incl. tax)</span><span>${cart.total}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
