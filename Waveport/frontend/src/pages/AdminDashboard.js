import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import { useAuth } from '../context/AuthContext';

// === DASHBOARD OVERVIEW ===
const Overview = () => {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          axios.get('/api/admin/stats'),
          axios.get('/api/admin/recent-activity')
        ]);
        if (statsRes.data.success) setStats(statsRes.data.stats);
        if (activityRes.data.success) setActivity(activityRes.data);
      } catch {
        setStats({ totalUsers: 847, fishermen: 234, buyers: 613, pendingApprovals: 12, totalFish: 156, totalOrders: 2840, totalRevenue: 482600, activeAuctions: 3 });
        setActivity({
          recentOrders: [
            { _id: 'o1', buyerName: 'Priya Shetty', totalAmount: 860, orderStatus: 'delivered', createdAt: new Date().toISOString() },
            { _id: 'o2', buyerName: 'Rahul Kumar', totalAmount: 1240, orderStatus: 'dispatched', createdAt: new Date().toISOString() },
          ],
          recentUsers: [
            { _id: 'u1', name: 'Suresh Naik', role: 'fisherman', isApproved: false, createdAt: new Date().toISOString() },
            { _id: 'u2', name: 'Anita Rao', role: 'buyer', isApproved: true, createdAt: new Date().toISOString() },
          ],
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="wave-loader" style={{ margin: '0 auto' }} /></div>;

  const statCards = [
    { icon: '👥', label: 'Total Users', value: stats?.totalUsers?.toLocaleString(), color: 'rgba(0,180,216,0.2)', border: 'rgba(0,180,216,0.3)' },
    { icon: '🎣', label: 'Fishermen', value: stats?.fishermen?.toLocaleString(), color: 'rgba(0,200,100,0.15)', border: 'rgba(0,200,100,0.3)' },
    { icon: '🛒', label: 'Buyers', value: stats?.buyers?.toLocaleString(), color: 'rgba(244,162,97,0.15)', border: 'rgba(244,162,97,0.3)' },
    { icon: '⏳', label: 'Pending Approvals', value: stats?.pendingApprovals, color: 'rgba(255,107,107,0.15)', border: 'rgba(255,107,107,0.3)' },
    { icon: '🐟', label: 'Fish Listings', value: stats?.totalFish, color: 'rgba(0,180,216,0.1)', border: 'rgba(0,180,216,0.2)' },
    { icon: '📦', label: 'Total Orders', value: stats?.totalOrders?.toLocaleString(), color: 'rgba(168,85,247,0.15)', border: 'rgba(168,85,247,0.3)' },
    { icon: '💰', label: 'Total Revenue', value: `₹${(stats?.totalRevenue / 1000).toFixed(0)}K`, color: 'rgba(0,200,100,0.15)', border: 'rgba(0,200,100,0.3)' },
    { icon: '🔨', label: 'Live Auctions', value: stats?.activeAuctions, color: 'rgba(255,107,107,0.15)', border: 'rgba(255,107,107,0.3)' },
  ];

  return (
    <div>
      <div style={{ marginBottom: 30 }}>
        <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'rgba(0,180,216,0.6)', marginBottom: 4 }}>SYSTEM OVERVIEW</div>
        <h2 style={{ fontFamily: 'Playfair Display', fontSize: '2rem' }}>Admin Dashboard</h2>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>Last updated: {new Date().toLocaleTimeString()}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{ background: s.color, border: `1px solid ${s.border}`, borderRadius: 16, padding: 20, transition: 'all 0.3s' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
            <div style={{ fontSize: '1.8rem', marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', fontWeight: 700, color: 'var(--wave-cyan)', marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 16, fontFamily: 'monospace', fontSize: '0.9rem' }}>RECENT ORDERS</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activity?.recentOrders?.map((o, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 10 }}>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{o.buyerName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{new Date(o.createdAt).toLocaleDateString()}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: 'var(--sand-gold)', fontWeight: 600 }}>₹{o.totalAmount}</div>
                  <span className={`badge badge-${o.orderStatus === 'delivered' ? 'success' : 'info'}`} style={{ fontSize: '0.7rem' }}>{o.orderStatus}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 16, fontFamily: 'monospace', fontSize: '0.9rem' }}>NEW REGISTRATIONS</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activity?.recentUsers?.map((u, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 10 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: '1.2rem' }}>{u.role === 'fisherman' ? '🎣' : '🛒'}</span>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{u.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', textTransform: 'capitalize' }}>{u.role}</div>
                  </div>
                </div>
                <span className={`badge badge-${u.isApproved ? 'success' : 'warning'}`} style={{ fontSize: '0.7rem' }}>{u.isApproved ? 'Approved' : 'Pending'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// === USER MANAGEMENT ===
const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ role: '', approved: '' });
  const [search, setSearch] = useState('');

  useEffect(() => { fetchUsers(); }, [filter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter.role) params.set('role', filter.role);
      if (filter.approved !== '') params.set('approved', filter.approved);
      const { data } = await axios.get(`/api/admin/users?${params}&limit=50`);
      if (data.success) setUsers(data.users);
    } catch {
      setUsers([
        { _id: 'u1', name: 'Rajan Kumar', email: 'rajan@email.com', phone: '9876543210', role: 'fisherman', isApproved: true, otpVerified: true, createdAt: new Date().toISOString() },
        { _id: 'u2', name: 'Priya Shetty', email: 'priya@email.com', phone: '9876543211', role: 'buyer', isApproved: true, otpVerified: true, createdAt: new Date().toISOString() },
        { _id: 'u3', name: 'Suresh Naik', email: 'suresh@email.com', phone: '9876543212', role: 'fisherman', isApproved: false, otpVerified: true, createdAt: new Date().toISOString() },
      ]);
    } finally { setLoading(false); }
  };

  const approve = async (id) => {
    try {
      await axios.put(`/api/admin/users/${id}/approve`);
      toast.success('User approved!');
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isApproved: true } : u));
    } catch { toast.error('Approval failed'); }
  };

  const reject = async (id) => {
    if (!window.confirm('Reject this user?')) return;
    try {
      await axios.put(`/api/admin/users/${id}/reject`);
      toast.success('User rejected');
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isApproved: false } : u));
    } catch { toast.error('Action failed'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return;
    try {
      await axios.delete(`/api/admin/users/${id}`);
      toast.success('User deleted');
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch { toast.error('Delete failed'); }
  };

  const filtered = users.filter(u => !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', marginBottom: 24 }}>👥 User Management</h2>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="form-input" style={{ maxWidth: 260 }} />
        <select value={filter.role} onChange={e => setFilter({ ...filter, role: e.target.value })} className="form-input" style={{ width: 150 }}>
          <option value="">All Roles</option>
          <option value="fisherman">Fishermen</option>
          <option value="buyer">Buyers</option>
        </select>
        <select value={filter.approved} onChange={e => setFilter({ ...filter, approved: e.target.value })} className="form-input" style={{ width: 180 }}>
          <option value="">All Status</option>
          <option value="true">Approved</option>
          <option value="false">Pending</option>
        </select>
      </div>

      {loading ? <div className="wave-loader" style={{ margin: '40px auto' }} /> : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Phone</th>
                <th>OTP</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                        {u.role === 'fisherman' ? '🎣' : '🛒'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-info" style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
                  <td style={{ fontFamily: 'monospace' }}>{u.phone}</td>
                  <td><span className={`badge badge-${u.otpVerified ? 'success' : 'danger'}`}>{u.otpVerified ? '✓' : '✗'}</span></td>
                  <td><span className={`badge badge-${u.isApproved ? 'success' : 'warning'}`}>{u.isApproved ? 'Approved' : 'Pending'}</span></td>
                  <td style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {!u.isApproved && u.otpVerified && (
                        <button onClick={() => approve(u._id)} style={{ background: 'rgba(0,200,100,0.2)', border: '1px solid rgba(0,200,100,0.4)', borderRadius: 8, padding: '5px 10px', color: '#00c864', cursor: 'pointer', fontSize: '0.8rem' }}>✓ Approve</button>
                      )}
                      {u.isApproved && (
                        <button onClick={() => reject(u._id)} style={{ background: 'rgba(255,107,107,0.15)', border: '1px solid rgba(255,107,107,0.3)', borderRadius: 8, padding: '5px 10px', color: 'var(--coral-red)', cursor: 'pointer', fontSize: '0.8rem' }}>✗ Revoke</button>
                      )}
                      <button onClick={() => deleteUser(u._id)} style={{ background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.2)', borderRadius: 8, padding: '5px 10px', color: 'var(--coral-red)', cursor: 'pointer', fontSize: '0.8rem' }}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.4)' }}>No users found</div>
          )}
        </div>
      )}
    </div>
  );
};

// === FISH MANAGEMENT ===
const FishManagement = () => {
  const [fish, setFish] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'saltwater', price: '', quantity: '', unit: 'kg', description: '', images: [''], youtubeRecipeUrl: '', fishermanId: '000000000000000000000001', fishermanName: 'Admin', catchLocation: 'Karnataka Coast', isFresh: true });

  useEffect(() => { fetchFish(); }, []);

  const fetchFish = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/admin/fish');
      if (data.success) setFish(data.fish);
    } catch { setFish([]); }
    finally { setLoading(false); }
  };

  const addFish = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/admin/fish', { ...form, price: Number(form.price), quantity: Number(form.quantity) });
      if (data.success) { toast.success('Fish added!'); setShowAdd(false); fetchFish(); }
    } catch { toast.error('Failed to add fish'); }
  };

  const deleteFish = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await axios.delete(`/api/admin/fish/${id}`);
      toast.success('Deleted');
      setFish(prev => prev.filter(f => f._id !== id));
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem' }}>🐟 Fish Management</h2>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary">
          {showAdd ? '✕ Cancel' : '+ Add Fish'}
        </button>
      </div>

      {showAdd && (
        <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
          <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 18 }}>Add Fish to Marketplace</h3>
          <form onSubmit={addFish}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
              <div className="form-group"><label>Name *</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="form-input" required /></div>
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="form-input">
                  {['saltwater','freshwater','prawn','shellfish','crab','squid','exotic'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Price (₹)</label><input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="form-input" /></div>
              <div className="form-group"><label>Quantity</label><input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} className="form-input" /></div>
              <div className="form-group"><label>Unit</label><select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="form-input"><option value="kg">kg</option><option value="piece">piece</option></select></div>
              <div className="form-group"><label>Image URL</label><input value={form.images[0]} onChange={e => setForm({ ...form, images: [e.target.value] })} className="form-input" placeholder="https://..." /></div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}><label>Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="form-input" rows={2} style={{ resize: 'vertical' }} /></div>
              <div className="form-group"><label>YouTube Recipe URL</label><input value={form.youtubeRecipeUrl} onChange={e => setForm({ ...form, youtubeRecipeUrl: e.target.value })} className="form-input" /></div>
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: 8 }}>🐟 Add to Marketplace</button>
          </form>
        </div>
      )}

      {loading ? <div className="wave-loader" style={{ margin: '40px auto' }} /> : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr><th>Fish</th><th>Category</th><th>Price</th><th>Stock</th><th>Seller</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {fish.map(f => (
                <tr key={f._id}>
                  <td>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <img src={f.images?.[0]} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                      <span style={{ fontWeight: 500 }}>{f.name}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-info">{f.category}</span></td>
                  <td style={{ color: 'var(--sand-gold)', fontWeight: 600 }}>₹{f.price}/{f.unit}</td>
                  <td>{f.quantity} {f.unit}</td>
                  <td style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>{f.fishermanName || (f.fishermanId?.name)}</td>
                  <td><span className={`badge badge-${f.isAvailable ? 'success' : 'danger'}`}>{f.isAvailable ? 'Active' : 'Sold Out'}</span></td>
                  <td>
                    <button onClick={() => deleteFish(f._id)} style={{ background: 'rgba(255,107,107,0.15)', border: '1px solid rgba(255,107,107,0.3)', borderRadius: 8, padding: '5px 10px', color: 'var(--coral-red)', cursor: 'pointer', fontSize: '0.8rem' }}>🗑 Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {fish.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.4)' }}>No fish listings</div>}
        </div>
      )}
    </div>
  );
};

// === ORDER MANAGEMENT ===
const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get('/api/admin/orders');
        if (data.success) setOrders(data.orders);
      } catch {
        setOrders([
          { _id: 'o1', buyerName: 'Priya Shetty', buyerPhone: '9876543210', totalAmount: 860, paymentMethod: 'upi', orderStatus: 'delivered', createdAt: new Date().toISOString(), items: [{ fishName: 'Rohu', quantity: 2 }] },
          { _id: 'o2', buyerName: 'Rahul Kumar', buyerPhone: '9876543211', totalAmount: 1240, paymentMethod: 'card', orderStatus: 'dispatched', createdAt: new Date().toISOString(), items: [{ fishName: 'Pomfret', quantity: 1 }] },
        ]);
      } finally { setLoading(false); }
    };
    fetchOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`/api/admin/orders/${id}/status`, { status, note: `Updated by admin` });
      toast.success('Order status updated');
      setOrders(prev => prev.map(o => o._id === id ? { ...o, orderStatus: status } : o));
    } catch { toast.error('Update failed'); }
  };

  const statusColor = { placed: 'var(--wave-cyan)', confirmed: 'var(--sand-gold)', processing: '#a855f7', dispatched: '#3b82f6', delivered: '#00c864', cancelled: 'var(--coral-red)' };

  return (
    <div>
      <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', marginBottom: 24 }}>📦 Order Management</h2>
      {loading ? <div className="wave-loader" style={{ margin: '40px auto' }} /> : (
        <div className="glass-card" style={{ overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr><th>Buyer</th><th>Items</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th>Update Status</th></tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{o.buyerName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace' }}>{o.buyerPhone}</div>
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
                    {o.items?.map((item, i) => <span key={i}>{item.fishName} ×{item.quantity}{i < o.items.length - 1 ? ', ' : ''}</span>)}
                  </td>
                  <td style={{ color: 'var(--sand-gold)', fontWeight: 600 }}>₹{o.totalAmount}</td>
                  <td style={{ textTransform: 'uppercase', fontSize: '0.8rem' }}>{o.paymentMethod}</td>
                  <td>
                    <span style={{ padding: '4px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 600, background: `${statusColor[o.orderStatus]}25`, color: statusColor[o.orderStatus], border: `1px solid ${statusColor[o.orderStatus]}40`, textTransform: 'capitalize' }}>
                      {o.orderStatus}
                    </span>
                  </td>
                  <td style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select onChange={e => { if (e.target.value) updateStatus(o._id, e.target.value); }}
                      defaultValue=""
                      style={{ background: 'rgba(0,180,216,0.1)', border: '1px solid rgba(0,180,216,0.3)', borderRadius: 8, padding: '6px 10px', color: '#fff', fontFamily: 'Sora', fontSize: '0.8rem', cursor: 'pointer' }}>
                      <option value="" disabled>Change status</option>
                      {['placed','confirmed','processing','dispatched','delivered','cancelled'].map(s => <option key={s} value={s} style={{ background: '#061a3a' }}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// === FEEDBACK MANAGEMENT ===
const FeedbackManagement = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState({ id: null, text: '' });

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await axios.get('/api/admin/feedback');
        if (data.success) setFeedbacks(data.feedback);
      } catch {
        setFeedbacks([
          { _id: 'f1', name: 'Priya S', email: 'priya@test.com', type: 'feedback', message: 'Great service! Fish was very fresh.', rating: 5, status: 'pending', createdAt: new Date().toISOString() },
          { _id: 'f2', name: 'Rahul K', email: 'rahul@test.com', type: 'complaint', message: 'Delivery was delayed by 2 hours.', rating: 3, status: 'pending', createdAt: new Date().toISOString() },
        ]);
      } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const sendReply = async (id) => {
    try {
      await axios.put(`/api/admin/feedback/${id}/reply`, { reply: reply.text });
      toast.success('Reply sent!');
      setFeedbacks(prev => prev.map(f => f._id === id ? { ...f, status: 'resolved', adminReply: reply.text } : f));
      setReply({ id: null, text: '' });
    } catch { toast.error('Failed to send reply'); }
  };

  const typeColor = { feedback: 'badge-info', complaint: 'badge-danger', suggestion: 'badge-warning', qna: 'badge-success' };

  return (
    <div>
      <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', marginBottom: 24 }}>💬 Feedback & Support</h2>
      {loading ? <div className="wave-loader" style={{ margin: '40px auto' }} /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {feedbacks.map(f => (
            <div key={f._id} className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{f.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{f.email}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className={`badge ${typeColor[f.type] || 'badge-info'}`}>{f.type}</span>
                  <span className={`badge badge-${f.status === 'resolved' ? 'success' : 'warning'}`}>{f.status}</span>
                  <span>{'⭐'.repeat(f.rating || 0)}</span>
                </div>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.7, marginBottom: 16, background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 14 }}>{f.message}</p>
              {f.adminReply && (
                <div style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.2)', borderRadius: 10, padding: 14, marginBottom: 16 }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--wave-cyan)', marginBottom: 4 }}>Admin Reply:</div>
                  <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>{f.adminReply}</p>
                </div>
              )}
              {f.status !== 'resolved' && (
                reply.id === f._id ? (
                  <div style={{ display: 'flex', gap: 10 }}>
                    <textarea value={reply.text} onChange={e => setReply({ ...reply, text: e.target.value })} placeholder="Write your reply..." className="form-input" rows={2} style={{ flex: 1, resize: 'vertical' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <button onClick={() => sendReply(f._id)} className="btn-primary" style={{ padding: '8px 16px' }}>Send</button>
                      <button onClick={() => setReply({ id: null, text: '' })} className="btn-secondary" style={{ padding: '8px 16px' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setReply({ id: f._id, text: '' })} className="btn-secondary" style={{ fontSize: '0.85rem', padding: '8px 18px' }}>💬 Reply</button>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// === MAIN ADMIN DASHBOARD ===
const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to:'/admin', icon:'📊', label:'Overview', exact:true },
    { to:'/admin/users', icon:'👥', label:'Users' },
    { to:'/admin/fish', icon:'🐟', label:'Fish Listings' },
    { to:'/admin/orders', icon:'📦', label:'Orders' },
    { to:'/admin/feedback', icon:'💬', label:'Feedback' },
    { to:'/marketplace', icon:'🌊', label:'View Market' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  return (
    <div style={{ background:'rgba(2,8,20,1)', minHeight:'100vh' }}>
      {/* Admin top bar */}
      <div style={{
        position:'fixed', top:0, left:0, right:0, height:64, zIndex:1000,
        background:'rgba(2,8,20,0.98)', borderBottom:'1px solid rgba(0,200,232,0.12)',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'0 24px', backdropFilter:'blur(20px)',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:9, height:9, borderRadius:'50%', background:'#00e5a0', boxShadow:'0 0 10px #00e5a0' }} />
          <span style={{ fontFamily:'JetBrains Mono,monospace', color:'rgba(0,200,232,0.8)', fontSize:'0.82rem', letterSpacing:'0.06em' }}>
            WAVEPORT ADMIN CONSOLE
          </span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:14, flexWrap:'wrap' }}>
          <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:'0.75rem', color:'rgba(255,255,255,0.3)' }}>
            {new Date().toLocaleString('en-IN')}
          </span>
          <button onClick={handleLogout} style={{ background:'rgba(255,87,87,0.14)', border:'1px solid rgba(255,87,87,0.3)', borderRadius:8, padding:'6px 14px', color:'var(--coral-red)', cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif', fontSize:'0.82rem' }}>
            ⏻ Logout
          </button>
        </div>
      </div>

      <div className="dashboard-layout">
        <Sidebar links={links} userInfo={{ icon:'⚙️', name:'Administrator', role:'Admin' }} />
        <main className="dashboard-content">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/fish" element={<FishManagement />} />
            <Route path="/orders" element={<OrderManagement />} />
            <Route path="/feedback" element={<FeedbackManagement />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
