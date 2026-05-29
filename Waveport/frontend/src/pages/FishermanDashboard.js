import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";

// === My Catch ===
const MyCatch = () => {
  const { user } = useAuth();
  const [fish, setFish] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', nameKannada: '', category: 'saltwater', price: '', quantity: '',
    unit: 'kg', description: '', images: [''], catchLocation: '',
    youtubeRecipeUrl: '', isFresh: true,
    nutrition: { calories: '', protein: '', fat: '' }
  });

  useEffect(() => { fetchFish(); }, []);

  const fetchFish = async () => {
    try {
      const { data } = await axios.get('/api/fish/fisherman/my-catch');
      if (data.success) setFish(data.fish);
    } catch { setFish([]); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/fish', { ...form, price: Number(form.price), quantity: Number(form.quantity) });
      if (data.success) {
        toast.success('🐟 Fish listing added!');
        setShowForm(false);
        fetchFish();
        setForm({ name: '', nameKannada: '', category: 'saltwater', price: '', quantity: '', unit: 'kg', description: '', images: [''], catchLocation: '', youtubeRecipeUrl: '', isFresh: true, nutrition: { calories: '', protein: '', fat: '' } });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add listing');
    }
  };

  const deleteFish = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await axios.delete(`/api/fish/${id}`);
      toast.success('Listing deleted');
      setFish(prev => prev.filter(f => f._id !== id));
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <div>
          <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem' }}>🐟 My Catch</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>Manage your fish listings</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? '✕ Cancel' : '+ Add New Fish'}
        </button>
      </div>

      {showForm && (
        <div className="glass-card" style={{ padding: 32, marginBottom: 30 }}>
          <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 20 }}>Add New Fish Listing</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label>Fish Name (English) *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="form-input" placeholder="Rohu" required />
              </div>
              <div className="form-group">
                <label>Fish Name (Kannada)</label>
                <input value={form.nameKannada} onChange={e => setForm({ ...form, nameKannada: e.target.value })} className="form-input" placeholder="ರೋಹು" />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="form-input">
                  {['saltwater','freshwater','prawn','shellfish','crab','squid','exotic'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Price per {form.unit} (₹) *</label>
                <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="form-input" placeholder="180" required />
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} className="form-input" placeholder="50" required />
              </div>
              <div className="form-group">
                <label>Unit</label>
                <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="form-input">
                  {['kg','g','piece','dozen'].map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Catch Location</label>
                <input value={form.catchLocation} onChange={e => setForm({ ...form, catchLocation: e.target.value })} className="form-input" placeholder="Arabian Sea, Udupi" />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Image URL</label>
                <input value={form.images[0]} onChange={e => setForm({ ...form, images: [e.target.value] })} className="form-input" placeholder="https://..." />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="form-input" rows={3} style={{ resize: 'vertical' }} placeholder="Describe the fish..." />
              </div>
              <div className="form-group">
                <label>YouTube Recipe URL</label>
                <input value={form.youtubeRecipeUrl} onChange={e => setForm({ ...form, youtubeRecipeUrl: e.target.value })} className="form-input" placeholder="https://youtube.com/..." />
              </div>
              <div className="form-group">
                <label>Calories (per 100g)</label>
                <input type="number" value={form.nutrition.calories} onChange={e => setForm({ ...form, nutrition: { ...form.nutrition, calories: e.target.value } })} className="form-input" placeholder="97" />
              </div>
              <div className="form-group">
                <label>Protein (g)</label>
                <input type="number" value={form.nutrition.protein} onChange={e => setForm({ ...form, nutrition: { ...form.nutrition, protein: e.target.value } })} className="form-input" placeholder="16" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button type="submit" className="btn-primary">🐟 Add Listing</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div style={{ textAlign: 'center', padding: 60 }}><div className="wave-loader" style={{ margin: '0 auto' }} /></div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
          {fish.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60 }}>
              <div style={{ fontSize: '5rem', marginBottom: 16 }}>🐠</div>
              <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 8 }}>No listings yet</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)' }}>Click "Add New Fish" to create your first listing</p>
            </div>
          )}
          {fish.map(f => (
            <div key={f._id} className="glass-card" style={{ overflow: 'hidden' }}>
              <img src={f.images?.[0] || 'https://source.unsplash.com/300x180/?fish'} alt={f.name}
                style={{ width: '100%', height: 150, objectFit: 'cover' }}
                onError={e => e.target.src = 'https://source.unsplash.com/300x180/?fish'}
              />
              <div style={{ padding: 16 }}>
                <h3 style={{ marginBottom: 4 }}>{f.name}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className="price-tag">₹{f.price}/{f.unit}</span>
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>{f.quantity} {f.unit} left</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className={`badge ${f.isAvailable ? 'badge-success' : 'badge-danger'}`}>{f.isAvailable ? 'Active' : 'Inactive'}</span>
                  <span className="badge badge-info">{f.sold || 0} sold</span>
                </div>
                <button onClick={() => deleteFish(f._id)} className="btn-danger" style={{ width: '100%', marginTop: 12, padding: '8px', fontSize: '0.85rem' }}>🗑️ Remove Listing</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// === Profile ===
const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', boatName: user?.boatName || '', licenseNumber: user?.licenseNumber || '', fishingArea: user?.fishingArea || '', language: user?.language || 'en' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.put('/api/auth/profile', form);
      if (data.success) { updateUser(data.user); toast.success('Profile updated!'); }
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', marginBottom: 30 }}>👤 My Profile</h2>
      <div className="glass-card" style={{ padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>🎣</div>
          <div>
            <h3 style={{ fontSize: '1.3rem' }}>{user?.name}</h3>
            <div style={{ color: 'var(--wave-cyan)', fontSize: '0.85rem' }}>Fisherman • {user?.isApproved ? '✅ Verified' : '⏳ Pending'}</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>{user?.email}</div>
          </div>
        </div>
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { label: 'Full Name', key: 'name', placeholder: 'Your name' },
              { label: 'Phone', key: 'phone', placeholder: '9876543210' },
              { label: 'Boat Name', key: 'boatName', placeholder: 'Sea Rider' },
              { label: 'License Number', key: 'licenseNumber', placeholder: 'KA-2024-001' },
            ].map(field => (
              <div key={field.key} className="form-group">
                <label>{field.label}</label>
                <input value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} placeholder={field.placeholder} className="form-input" />
              </div>
            ))}
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Fishing Area</label>
              <input value={form.fishingArea} onChange={e => setForm({ ...form, fishingArea: e.target.value })} placeholder="Arabian Sea, Udupi Coast" className="form-input" />
            </div>
            <div className="form-group">
              <label>Preferred Language</label>
              <select value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} className="form-input">
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ</option>
                <option value="hi">हिंदी</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary" disabled={saving} style={{ marginTop: 8 }}>
            {saving ? '⏳ Saving...' : '💾 Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

// === Earnings overview ===
const Earnings = () => {
  const stats = [
    { icon: '💰', label: 'Total Earnings', value: '₹48,200', trend: '+12%' },
    { icon: '📦', label: 'Orders Fulfilled', value: '234', trend: '+8%' },
    { icon: '🐟', label: 'Fish Sold (kg)', value: '1,840', trend: '+15%' },
    { icon: '⭐', label: 'Avg Rating', value: '4.7/5', trend: '+0.2' },
  ];
  return (
    <div>
      <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', marginBottom: 30 }}>💰 Earnings</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20, marginBottom: 30 }}>
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(0,180,216,0.2), rgba(26,95,158,0.2))' }}>{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div style={{ color: '#00c864', fontSize: '0.75rem', marginTop: 2 }}>{s.trend} this month</div>
            </div>
          </div>
        ))}
      </div>
      <div className="glass-card" style={{ padding: 28 }}>
        <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 20 }}>Recent Transactions</h3>
        <table className="data-table">
          <thead><tr><th>Fish</th><th>Quantity</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {[
              { fish: 'Rohu', qty: '10 kg', amount: '₹1,800', date: 'Today', status: 'delivered' },
              { fish: 'Pomfret', qty: '5 kg', amount: '₹2,250', date: 'Yesterday', status: 'dispatched' },
              { fish: 'Prawns', qty: '8 kg', amount: '₹4,160', date: '2 days ago', status: 'delivered' },
            ].map((row, i) => (
              <tr key={i}>
                <td>🐟 {row.fish}</td>
                <td>{row.qty}</td>
                <td style={{ color: 'var(--sand-gold)', fontWeight: 600 }}>{row.amount}</td>
                <td style={{ color: 'rgba(255,255,255,0.5)' }}>{row.date}</td>
                <td><span className={`badge badge-${row.status === 'delivered' ? 'success' : 'info'}`}>{row.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Main Dashboard
const FishermanDashboard = () => {
  const { user } = useAuth();
  const sidebarLinks = [
    { to:'/fisherman', icon:'📊', label:'Overview', exact:true },
    { to:'/fisherman/my-catch', icon:'🐟', label:'My Catch' },
    { to:'/fisherman/earnings', icon:'💰', label:'Earnings' },
    { to:'/fisherman/profile', icon:'👤', label:'Profile' },
    { to:'/weather', icon:'🌤️', label:'Weather' },
    { to:'/auctions', icon:'🔨', label:'Auctions' },
  ];

  return (
    <div style={{ background:'var(--dark-depth)', minHeight:'100vh' }}>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar links={sidebarLinks} userInfo={{ icon:'🎣', name: user?.name, role:'Fisherman' }} />
        <main className="dashboard-content">
          <Routes>
            <Route path="/" element={
              <div style={{ animation:'fadeInUp 0.5s ease both' }}>
                <div style={{ marginBottom:28 }}>
                  <h2 style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'clamp(1.6rem,3vw,2.2rem)', marginBottom:4 }}>
                    👋 Welcome back, <span style={{ color:'var(--wave-cyan)' }}>{user?.name?.split(' ')[0]}</span>
                  </h2>
                  <p style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.9rem' }}>Here's your fishing business at a glance</p>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:16, marginBottom:24 }}>
                  {[
                    { icon:'🐟', label:'Active Listings', value:'12', color:'rgba(0,200,232,0.15)', border:'rgba(0,200,232,0.25)' },
                    { icon:'📦', label:'Pending Orders', value:'3', color:'rgba(255,200,107,0.12)', border:'rgba(255,200,107,0.25)' },
                    { icon:'💰', label:"Today's Revenue", value:'₹4,200', color:'rgba(0,229,160,0.12)', border:'rgba(0,229,160,0.25)' },
                    { icon:'⭐', label:'Rating', value:'4.7', color:'rgba(155,93,229,0.12)', border:'rgba(155,93,229,0.25)' },
                  ].map((s, i) => (
                    <div key={i} className="stat-card" style={{ background:s.color, border:`1px solid ${s.border}` }}>
                      <div className="stat-icon" style={{ background:'rgba(255,255,255,0.07)' }}>{s.icon}</div>
                      <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
                    </div>
                  ))}
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:18 }}>
                  <div className="glass-card" style={{ padding:24 }}>
                    <h3 style={{ color:'var(--wave-cyan)', marginBottom:16, fontSize:'1rem' }}>🚀 Quick Actions</h3>
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                      <Link to="/fisherman/my-catch" className="btn-primary" style={{ justifyContent:'center' }}>+ Add Fish Listing</Link>
                      <Link to="/auctions" className="btn-secondary" style={{ justifyContent:'center' }}>🔨 Create Auction</Link>
                      <Link to="/weather" className="btn-secondary" style={{ justifyContent:'center' }}>🌤️ Sea Weather</Link>
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding:24 }}>
                    <h3 style={{ color:'var(--wave-cyan)', marginBottom:16, fontSize:'1rem' }}>📊 This Week</h3>
                    {[
                      { label:'Fish Sold', value:'48 kg', icon:'🐟' },
                      { label:'Revenue', value:'₹12,400', icon:'💰' },
                      { label:'New Orders', value:'7', icon:'📦' },
                    ].map((item,i) => (
                      <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                        <span style={{ color:'rgba(255,255,255,0.55)', fontSize:'0.88rem' }}>{item.icon} {item.label}</span>
                        <span style={{ fontWeight:700, color:'#fff', fontSize:'0.92rem' }}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            } />
            <Route path="/my-catch" element={<MyCatch />} />
            <Route path="/earnings" element={<Earnings />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default FishermanDashboard;
