import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const deliveryCharge = cartTotal > 500 ? 0 : 40;
  const total = cartTotal + deliveryCharge;

  if (cart.length === 0) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--dark-depth)' }}>
        <Navbar />
        <div style={{ paddingTop: 120, textAlign: 'center', padding: '120px 24px' }}>
          <div style={{ fontSize: '6rem', marginBottom: 20 }}>🛒</div>
          <h2 style={{ marginBottom: 12 }}>Your cart is empty</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 30 }}>Add some fresh fish from the marketplace!</p>
          <Link to="/marketplace" className="btn-primary">Browse Marketplace</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 24px 60px' }}>
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: '2.5rem', marginBottom: 32 }}>🛒 Your Cart</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 28 }}>
          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {cart.map((item, i) => (
              <div key={i} className="glass-card" style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
                <img src={item.image || 'https://source.unsplash.com/100x100/?fish'} alt={item.fishName}
                  style={{ width: 80, height: 80, borderRadius: 12, objectFit: 'cover' }}
                  onError={e => e.target.src = 'https://source.unsplash.com/100x100/?fish'}
                />
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: 4 }}>{item.fishName}</h3>
                  <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: 8 }}>by {item.fishermanName} • ₹{item.price}/{item.unit}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.07)', borderRadius: 50, border: '1px solid rgba(0,180,216,0.2)' }}>
                      <button onClick={() => updateQuantity(item.fishId, item.quantity - 0.5)}
                        style={{ width: 34, height: 34, background: 'none', border: 'none', color: 'var(--wave-cyan)', cursor: 'pointer', fontSize: '1.1rem' }}>−</button>
                      <span style={{ width: 40, textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.fishId, item.quantity + 0.5)}
                        style={{ width: 34, height: 34, background: 'none', border: 'none', color: 'var(--wave-cyan)', cursor: 'pointer', fontSize: '1.1rem' }}>+</button>
                    </div>
                    <span style={{ color: 'var(--sand-gold)', fontWeight: 700 }}>₹{(item.price * item.quantity).toFixed(0)}</span>
                  </div>
                </div>
                <button onClick={() => removeFromCart(item.fishId)}
                  style={{ background: 'rgba(255,107,107,0.15)', border: '1px solid rgba(255,107,107,0.3)', borderRadius: 10, padding: '8px 12px', color: 'var(--coral-red)', cursor: 'pointer', fontSize: '1rem' }}>🗑️</button>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="glass-card" style={{ padding: 28, height: 'fit-content', position: 'sticky', top: 100 }}>
            <h3 style={{ marginBottom: 20, color: 'var(--wave-cyan)' }}>Order Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)' }}>
                <span>Subtotal ({cart.length} items)</span>
                <span>₹{cartTotal.toFixed(0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)' }}>
                <span>Delivery</span>
                <span style={{ color: deliveryCharge === 0 ? '#00c864' : 'inherit' }}>
                  {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                </span>
              </div>
              {cartTotal > 500 && (
                <div style={{ background: 'rgba(0,200,100,0.1)', border: '1px solid rgba(0,200,100,0.2)', borderRadius: 10, padding: '8px 12px', color: '#00c864', fontSize: '0.8rem' }}>
                  🎉 Free delivery on orders above ₹500!
                </div>
              )}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
                <span>Total</span>
                <span style={{ color: 'var(--sand-gold)' }}>₹{total.toFixed(0)}</span>
              </div>
            </div>
            <button onClick={() => navigate('/checkout')} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: '1rem', marginBottom: 12 }}>
              Proceed to Checkout →
            </button>
            <Link to="/marketplace" style={{ display: 'block', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', textDecoration: 'none' }}>
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CheckoutPage = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    street: user?.address || '',
    city: user?.city || '',
    state: 'Karnataka',
    pincode: user?.pincode || ''
  });

  const deliveryCharge = cartTotal > 500 ? 0 : 40;
  const total = cartTotal - couponDiscount + deliveryCharge;

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const { data } = await axios.post('/api/coupons/validate', { code: couponCode, orderTotal: cartTotal });
      if (data.success) {
        setCouponDiscount(data.discount);
        setCouponApplied(true);
        toast.success(`🎉 Coupon applied! Saved ₹${data.discount}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const handlePlaceOrder = async () => {
    if (!address.street || !address.city || !address.pincode) {
      return toast.error('Please fill all address fields');
    }
    setLoading(true);
    try {
      const items = cart.map(item => ({
        fishId: item.fishId,
        fishName: item.fishName,
        quantity: item.quantity,
        price: item.price,
        unit: item.unit,
        image: item.image
      }));
      const { data } = await axios.post('/api/orders', {
        items, paymentMethod, deliveryAddress: address,
        couponCode: couponApplied ? couponCode : undefined
      });
      if (data.success) {
        clearCart();
        toast.success('🎉 Order placed! Tracking ID: ' + data.trackingId);
        navigate('/buyer');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  const PAYMENT_METHODS = [
    { id: 'upi', label: 'UPI', icon: '📱', desc: 'GPay, PhonePe, Paytm' },
    { id: 'card', label: 'Card', icon: '💳', desc: 'Credit / Debit card' },
    { id: 'netbanking', label: 'Net Banking', icon: '🏦', desc: 'All major banks' },
    { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when delivered' },
  ];

  return (
    <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 24px 60px' }}>
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: '2.5rem', marginBottom: 32 }}>💳 Checkout</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 28 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Delivery address */}
            <div className="glass-card" style={{ padding: 28 }}>
              <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 20 }}>🏠 Delivery Address</h3>
              <div className="form-group">
                <label>Street / House No.</label>
                <input value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} placeholder="123, Fish Market Road" className="form-input" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label>City</label>
                  <input value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} placeholder="Udupi" className="form-input" />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} className="form-input" />
                </div>
                <div className="form-group">
                  <label>Pincode</label>
                  <input value={address.pincode} onChange={e => setAddress({ ...address, pincode: e.target.value })} placeholder="576101" className="form-input" />
                </div>
              </div>
            </div>

            {/* Payment method */}
            <div className="glass-card" style={{ padding: 28 }}>
              <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 20 }}>💰 Payment Method</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {PAYMENT_METHODS.map(method => (
                  <div key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    style={{
                      padding: 18, borderRadius: 14, cursor: 'pointer',
                      border: `2px solid ${paymentMethod === method.id ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.1)'}`,
                      background: paymentMethod === method.id ? 'rgba(0,180,216,0.1)' : 'rgba(255,255,255,0.04)',
                      transition: 'all 0.3s'
                    }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>{method.icon}</div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{method.label}</div>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)' }}>{method.desc}</div>
                  </div>
                ))}
              </div>

              {paymentMethod === 'upi' && (
                <div style={{ marginTop: 16, background: 'rgba(0,180,216,0.08)', borderRadius: 12, padding: 16 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>UPI ID</label>
                    <input placeholder="yourname@paytm" className="form-input" />
                  </div>
                </div>
              )}
            </div>

            {/* Coupon */}
            <div className="glass-card" style={{ padding: 28 }}>
              <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 16 }}>🎟️ Coupon Code</h3>
              <div style={{ display: 'flex', gap: 12 }}>
                <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="form-input"
                  style={{ flex: 1 }}
                  disabled={couponApplied}
                />
                <button onClick={applyCoupon} className="btn-secondary" disabled={couponApplied}>
                  {couponApplied ? '✅ Applied' : 'Apply'}
                </button>
              </div>
              {couponApplied && (
                <div style={{ marginTop: 12, color: '#00c864', fontSize: '0.85rem' }}>🎉 Saved ₹{couponDiscount} with coupon!</div>
              )}
              <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)' }}>Try: WELCOME10, FISH20, NEWUSER</div>
            </div>
          </div>

          {/* Order summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="glass-card" style={{ padding: 28 }}>
              <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 16 }}>📋 Order Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                {cart.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>{item.fishName} × {item.quantity}{item.unit}</span>
                    <span>₹{(item.price * item.quantity).toFixed(0)}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.6)' }}>
                  <span>Subtotal</span><span>₹{cartTotal.toFixed(0)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#00c864' }}>
                    <span>Discount</span><span>−₹{couponDiscount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.6)' }}>
                  <span>Delivery</span>
                  <span style={{ color: deliveryCharge === 0 ? '#00c864' : 'inherit' }}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.15rem' }}>
                  <span>Total</span>
                  <span style={{ color: 'var(--sand-gold)' }}>₹{total.toFixed(0)}</span>
                </div>
              </div>
              <button onClick={handlePlaceOrder} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 15, fontSize: '1rem' }} disabled={loading}>
                {loading ? '⏳ Placing Order...' : '🚀 Place Order'}
              </button>
              <div style={{ marginTop: 16, display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>🔒 Secure Payment</span>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>📦 Delivery in 1-2 days</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
