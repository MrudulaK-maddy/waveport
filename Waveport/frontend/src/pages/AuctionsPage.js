import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';

const MOCK_AUCTIONS = [
  { _id: 'a1', fishName: 'Premium Hilsa (Ilish)', fishermanName: 'Pradeep Rao', description: 'Fresh Hilsa caught this morning from Bay of Bengal waters. Exceptional quality.', quantity: 10, unit: 'kg', startingPrice: 500, currentPrice: 750, minBidIncrement: 25, startTime: new Date(Date.now() - 30*60000).toISOString(), endTime: new Date(Date.now() + 45*60000).toISOString(), status: 'active', totalBidders: 8, bids: [], fishImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Tenualosa_ilisha.jpg/640px-Tenualosa_ilisha.jpg' },
  { _id: 'a2', fishName: 'Live Mud Crabs (Large)', fishermanName: 'Suresh Naik', description: 'Jumbo live mud crabs from Udupi backwaters. Minimum 800g each.', quantity: 5, unit: 'kg', startingPrice: 600, currentPrice: 900, minBidIncrement: 50, startTime: new Date(Date.now() - 60*60000).toISOString(), endTime: new Date(Date.now() + 20*60000).toISOString(), status: 'active', totalBidders: 12, bids: [], fishImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Mud_crab_Scylla_serrata.jpg/640px-Mud_crab_Scylla_serrata.jpg' },
  { _id: 'a3', fishName: 'Barramundi (Farm Fresh)', fishermanName: 'Mohammed Ali', description: 'Premium farm-fresh barramundi, chef-grade quality.', quantity: 8, unit: 'kg', startingPrice: 400, currentPrice: 400, minBidIncrement: 20, startTime: new Date(Date.now() + 2*60*60000).toISOString(), endTime: new Date(Date.now() + 4*60*60000).toISOString(), status: 'upcoming', totalBidders: 0, bids: [], fishImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Barramundi.jpg/640px-Barramundi.jpg' },
];

const AuctionCard = ({ auction, onBid }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [bidding, setBidding] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const timer = setInterval(() => {
      const end = new Date(auction.endTime);
      const now = new Date();
      const diff = end - now;
      if (diff <= 0) { setTimeLeft('Ended'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h}h ${m}m ${s}s`);
    }, 1000);
    return () => clearInterval(timer);
  }, [auction.endTime]);

  const handleBid = async () => {
    if (!user) { toast.error('Login to bid'); return; }
    if (!bidAmount || Number(bidAmount) <= auction.currentPrice) {
      toast.error(`Bid must be above ₹${auction.currentPrice}`);
      return;
    }
    setBidding(true);
    try {
      await onBid(auction._id, Number(bidAmount));
      toast.success(`🎉 Bid of ₹${bidAmount} placed!`);
      setBidAmount('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bid failed');
    } finally {
      setBidding(false);
    }
  };

  const isActive = auction.status === 'active';
  const isUpcoming = auction.status === 'upcoming';
  const statusColor = isActive ? '#00c864' : isUpcoming ? 'var(--sand-gold)' : 'rgba(255,255,255,0.4)';

  return (
    <div className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', height: 180 }}>
        <img src={auction.fishImage || 'https://source.unsplash.com/400x200/?fish'} alt={auction.fishName}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={e => e.target.src = 'https://source.unsplash.com/400x200/?fish'}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(6,26,58,0.9), transparent)' }} />
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          <span style={{ background: statusColor, color: '#fff', padding: '4px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700 }}>
            {isActive ? '🔴 LIVE' : isUpcoming ? '⏳ UPCOMING' : '✅ ENDED'}
          </span>
        </div>
        {isActive && (
          <div style={{ position: 'absolute', bottom: 12, right: 12 }}>
            <span className="auction-timer" style={{ background: 'rgba(0,0,0,0.7)', padding: '4px 12px', borderRadius: 8, fontSize: '0.9rem' }}>
              ⏱ {timeLeft}
            </span>
          </div>
        )}
      </div>

      <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>{auction.fishName}</h3>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: 12 }}>by {auction.fishermanName} • {auction.quantity} {auction.unit}</p>
        <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 16, flex: 1 }}>{auction.description}</p>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', marginBottom: 2 }}>Current Bid</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--sand-gold)', fontFamily: 'Playfair Display' }}>₹{auction.currentPrice}</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>Min increment: ₹{auction.minBidIncrement}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', marginBottom: 2 }}>Bidders</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--wave-cyan)', fontFamily: 'Playfair Display' }}>{auction.totalBidders}</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>participants</div>
          </div>
        </div>

        {isActive && (
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="number"
              value={bidAmount}
              onChange={e => setBidAmount(e.target.value)}
              placeholder={`Min ₹${auction.currentPrice + auction.minBidIncrement}`}
              className="form-input"
              style={{ flex: 1, padding: '10px 14px' }}
            />
            <button onClick={handleBid} className="btn-primary" style={{ padding: '10px 18px', whiteSpace: 'nowrap' }} disabled={bidding}>
              {bidding ? '...' : '🔨 Bid'}
            </button>
          </div>
        )}

        {isUpcoming && (
          <div style={{ background: 'rgba(244,162,97,0.1)', border: '1px solid rgba(244,162,97,0.3)', borderRadius: 12, padding: 12, textAlign: 'center', color: 'var(--sand-gold)', fontSize: '0.85rem' }}>
            ⏳ Starts: {new Date(auction.startTime).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
};

const AuctionsPage = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { user } = useAuth();

  useEffect(() => {
    fetchAuctions();
    const socket = io('http://localhost:5000');
    socket.on('newBid', (data) => {
      setAuctions(prev => prev.map(a =>
        a._id === data.auctionId ? { ...a, currentPrice: data.amount, totalBidders: data.totalBidders } : a
      ));
    });
    socket.on('newAuction', (auction) => {
      setAuctions(prev => [auction, ...prev]);
      toast('🎣 New auction started!', { icon: '🔔' });
    });
    return () => socket.disconnect();
  }, []);

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/auctions');
      if (data.success && data.auctions.length > 0) setAuctions(data.auctions);
      else setAuctions(MOCK_AUCTIONS);
    } catch {
      setAuctions(MOCK_AUCTIONS);
    } finally {
      setLoading(false);
    }
  };

  const placeBid = async (auctionId, amount) => {
    // Mock auction IDs (a1, a2, a3) are not real MongoDB ObjectIds
    // Simulate bid locally so UI works without DB
    const isMockId = auctionId.startsWith('a') && auctionId.length < 10;
    if (isMockId) {
      setAuctions(prev => prev.map(a =>
        a._id === auctionId
          ? { ...a, currentPrice: amount, totalBidders: (a.totalBidders || 0) + 1 }
          : a
      ));
      return; // success — no API call needed for mock
    }
    await axios.post(`/api/auctions/${auctionId}/bid`, { amount });
    setAuctions(prev => prev.map(a =>
      a._id === auctionId ? { ...a, currentPrice: amount } : a
    ));
  };

  const filtered = filter === 'all' ? auctions : auctions.filter(a => a.status === filter);

  return (
    <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ paddingTop: 90, maxWidth: 1200, margin: '0 auto', padding: '90px 24px 60px' }}>
        <div style={{ textAlign: 'center', marginBottom: 50 }}>
          <h1 className="section-title" style={{ fontSize: '3rem' }}>🔨 Live Fish Auctions</h1>
          <p className="section-subtitle">Bid on premium catches before they hit the market</p>
        </div>

        {/* Live indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center', marginBottom: 30 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#00c864', boxShadow: '0 0 10px #00c864', animation: 'pulse-glow 1.5s ease-in-out infinite' }} />
          <span style={{ color: '#00c864', fontWeight: 600 }}>Real-time bidding active</span>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 30 }}>
          {[{ id: 'all', label: 'All Auctions' }, { id: 'active', label: '🔴 Live Now' }, { id: 'upcoming', label: '⏳ Upcoming' }, { id: 'ended', label: '✅ Ended' }].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              style={{
                padding: '8px 20px', borderRadius: 50, border: 'none', cursor: 'pointer',
                background: filter === f.id ? 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))' : 'rgba(255,255,255,0.06)',
                color: filter === f.id ? '#fff' : 'rgba(255,255,255,0.6)',
                fontFamily: 'Sora', fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.3s'
              }}>{f.label}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
            {[1,2,3].map(i => <div key={i} style={{ height: 400, borderRadius: 20, background: 'rgba(255,255,255,0.04)', animation: 'shimmer 1.5s infinite' }} />)}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
            {filtered.map(auction => (
              <AuctionCard key={auction._id} auction={auction} onBid={placeBid} />
            ))}
          </div>
        )}

        {filtered.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: '5rem', marginBottom: 20 }}>🔨</div>
            <h3 style={{ color: 'var(--wave-cyan)' }}>No auctions in this category</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionsPage;
