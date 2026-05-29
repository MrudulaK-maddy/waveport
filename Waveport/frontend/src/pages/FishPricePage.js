import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/common/Navbar';

const FISH_PRICES = [
  { id:1, name:'Rohu', emoji:'🐟', category:'Freshwater', base:180, unit:'kg', bestBuy:'Early Morning', season:'Oct–Mar', tip:'Prices drop 15–20% after 9 AM when daily quota is met.' },
  { id:2, name:'Pomfret', emoji:'🐠', category:'Saltwater', base:450, unit:'kg', bestBuy:'Dawn (5–7 AM)', season:'Nov–Feb', tip:'Festival seasons spike price by 30%. Buy 2 days before festivals.' },
  { id:3, name:'Tiger Prawns', emoji:'🦐', category:'Prawn', base:520, unit:'kg', bestBuy:'Morning (6–10 AM)', season:'Oct–Mar', tip:'Weekend prices are 10% higher. Monday morning is cheapest.' },
  { id:4, name:'Kingfish', emoji:'🐡', category:'Saltwater', base:380, unit:'kg', bestBuy:'Early Morning', season:'Nov–Jan', tip:'Monsoon ban (Jun–Sep) causes shortages. Stock up in May.' },
  { id:5, name:'Mackerel', emoji:'🐟', category:'Saltwater', base:160, unit:'kg', bestBuy:'Anytime', season:'Jul–Dec', tip:'Most stable price. July–August is peak season — best quality.' },
  { id:6, name:'Hilsa', emoji:'🐠', category:'Saltwater', base:600, unit:'kg', bestBuy:'Aug–Sep Only', season:'Jul–Sep', tip:'Highly seasonal. Price doubles outside season. Buy in August.' },
  { id:7, name:'Mud Crab', emoji:'🦀', category:'Crab', base:680, unit:'kg', bestBuy:'Weekday mornings', season:'Aug–Nov', tip:'Live crabs are 20% more expensive but worth it for freshness.' },
  { id:8, name:'Squid', emoji:'🦑', category:'Squid', base:290, unit:'kg', bestBuy:'Morning', season:'Oct–Feb', tip:'Night catch arrives at 5 AM. Buy before 7 AM for best price.' },
];

const genHistory = (base, days = 30) => {
  let price = base;
  return Array.from({ length: days }, (_, i) => {
    const change = (Math.random() - 0.48) * base * 0.06;
    price = Math.max(base * 0.7, Math.min(base * 1.35, price + change));
    const date = new Date();
    date.setDate(date.getDate() - (days - 1 - i));
    return { date: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), price: Math.round(price) };
  });
};

const MiniChart = ({ data, color, width = 120, height = 40 }) => {
  if (!data?.length) return null;
  const min = Math.min(...data.map(d => d.price));
  const max = Math.max(...data.map(d => d.price));
  const range = max - min || 1;
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((d.price - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`g${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round"/>
      <polygon points={`0,${height} ${pts} ${width},${height}`} fill={`url(#g${color.replace('#','')})`}/>
    </svg>
  );
};

const BigChart = ({ data, color }) => {
  const W = 500, H = 140;
  if (!data?.length) return null;
  const min = Math.min(...data.map(d => d.price));
  const max = Math.max(...data.map(d => d.price));
  const range = max - min || 1;
  const pad = 10;
  const pts = data.map((d, i) => {
    const x = pad + (i / (data.length - 1)) * (W - pad * 2);
    const y = pad + (1 - (d.price - min) / range) * (H - pad * 2);
    return `${x},${y}`;
  }).join(' ');
  const last = data[data.length - 1];
  const prev = data[data.length - 2];
  const trending = last.price >= prev.price;
  return (
    <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        <defs>
          <linearGradient id="bigGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.02"/>
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map((f, i) => (
          <line key={i} x1={pad} y1={pad + f * (H - pad * 2)} x2={W - pad} y2={pad + f * (H - pad * 2)} stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="4,4"/>
        ))}
        {/* Area fill */}
        <polygon points={`${pad},${H - pad} ${pts} ${W - pad},${H - pad}`} fill="url(#bigGrad)"/>
        {/* Line */}
        <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round"/>
        {/* Last point dot */}
        {(() => {
          const lastPt = pts.split(' ').pop().split(',');
          return <circle cx={lastPt[0]} cy={lastPt[1]} r="4" fill={color} stroke="#fff" strokeWidth="2"/>;
        })()}
      </svg>
      {/* X-axis labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 10px 0', fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)' }}>
        {data.filter((_, i) => i % 5 === 0).map((d, i) => <span key={i}>{d.date}</span>)}
      </div>
    </div>
  );
};

export default function FishPricePage() {
  const [selected, setSelected] = useState(FISH_PRICES[0]);
  const [histories] = useState(() => {
    const h = {};
    FISH_PRICES.forEach(f => { h[f.id] = genHistory(f.base); });
    return h;
  });
  const [livePrice, setLivePrice] = useState({});
  const [priceDir, setPriceDir] = useState({});
  const [filter, setFilter] = useState('all');

  // Simulate live price ticks
  useEffect(() => {
    const init = {};
    FISH_PRICES.forEach(f => { init[f.id] = f.base; });
    setLivePrice(init);

    const interval = setInterval(() => {
      setLivePrice(prev => {
        const next = { ...prev };
        const dirs = {};
        FISH_PRICES.forEach(f => {
          const change = (Math.random() - 0.48) * f.base * 0.015;
          const newPrice = Math.round(Math.max(f.base * 0.75, Math.min(f.base * 1.3, prev[f.id] + change)));
          dirs[f.id] = newPrice > prev[f.id] ? 'up' : newPrice < prev[f.id] ? 'down' : '';
          next[f.id] = newPrice;
        });
        setPriceDir(dirs);
        return next;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const hist = histories[selected.id] || [];
  const currentPrice = livePrice[selected.id] || selected.base;
  const startPrice = hist[0]?.price || selected.base;
  const change = currentPrice - startPrice;
  const changePct = ((change / startPrice) * 100).toFixed(1);
  const trending = change >= 0;
  const color = trending ? '#00e5a0' : '#ff5757';

  const categories = ['all', ...new Set(FISH_PRICES.map(f => f.category))];
  const filtered = filter === 'all' ? FISH_PRICES : FISH_PRICES.filter(f => f.category === filter);

  const hours = ['12am','3am','6am','9am','12pm','3pm','6pm','9pm'];
  const hourlyPattern = [85, 78, 72, 65, 80, 90, 95, 88]; // index = price % relative

  return (
    <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1300, margin: '0 auto', padding: '86px 24px 60px' }}>

        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 16px', borderRadius: 50, background: 'rgba(0,229,160,0.1)', border: '1px solid rgba(0,229,160,0.25)', fontSize: '0.78rem', color: '#00e5a0', fontWeight: 700, marginBottom: 14 }}>
            <span style={{ width: 7, height: 7, background: '#00e5a0', borderRadius: '50%', boxShadow: '0 0 8px #00e5a0', animation: 'pulse-glow 1.5s infinite' }} />
            LIVE PRICES — Updates every 2.5s
          </div>
          <h1 style={{ fontFamily: 'Cormorant Garamond,serif', fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 700, marginBottom: 8 }}>
            Fish Price <span style={{ color: 'var(--wave-cyan)' }}>Dashboard</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem' }}>Real-time price tracking · 30-day history · Best time to buy insights</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>

          {/* Left */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Selected fish big chart */}
            <div className="glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <div style={{ fontSize: '3rem' }}>{selected.emoji}</div>
                  <div>
                    <h2 style={{ fontSize: '1.6rem', marginBottom: 2 }}>{selected.name}</h2>
                    <span className="badge badge-info">{selected.category}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Cormorant Garamond,serif', fontSize: '2.8rem', fontWeight: 700, color: color, lineHeight: 1 }}>
                    ₹{(livePrice[selected.id] || selected.base)}
                    <span style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.4)', fontFamily: 'Plus Jakarta Sans,sans-serif' }}>/{selected.unit}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color, marginTop: 4, fontWeight: 600 }}>
                    {trending ? '▲' : '▼'} ₹{Math.abs(change)} ({changePct}%) vs 30d ago
                  </div>
                </div>
              </div>
              <BigChart data={hist} color={color} />
            </div>

            {/* Hourly pattern */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ marginBottom: 18, fontSize: '1.1rem', color: 'var(--wave-cyan)' }}>⏰ Today's Price Pattern — {selected.name}</h3>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 80, padding: '0 4px' }}>
                {hourlyPattern.map((h, i) => {
                  const isMin = h === Math.min(...hourlyPattern);
                  const isMax = h === Math.max(...hourlyPattern);
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div title={`${hours[i]}: ${isMin ? 'Lowest' : isMax ? 'Highest' : 'Normal'}`}
                        style={{ width: '100%', height: h * 0.7, background: isMin ? 'var(--emerald)' : isMax ? 'var(--coral-red)' : 'rgba(0,200,232,0.45)', borderRadius: '4px 4px 0 0', transition: 'all 0.3s', cursor: 'pointer', border: isMin ? '1px solid #00e5a0' : 'none', position: 'relative' }}
                        onMouseEnter={e => { e.target.style.opacity = '0.75'; }}
                        onMouseLeave={e => { e.target.style.opacity = '1'; }}
                      />
                      <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap' }}>{hours[i]}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 14, fontSize: '0.78rem' }}>
                <span style={{ color: '#00e5a0' }}>🟢 Cheapest: {hours[hourlyPattern.indexOf(Math.min(...hourlyPattern))]}</span>
                <span style={{ color: '#ff5757' }}>🔴 Most expensive: {hours[hourlyPattern.indexOf(Math.max(...hourlyPattern))]}</span>
              </div>
            </div>

            {/* Best time to buy */}
            <div className="glass-card" style={{ padding: 24, background: 'linear-gradient(135deg,rgba(0,229,160,0.06),rgba(0,200,232,0.06))', border: '1px solid rgba(0,229,160,0.2)' }}>
              <h3 style={{ marginBottom: 16, fontSize: '1.1rem', color: '#00e5a0' }}>🎯 Best Time to Buy — {selected.name}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {[
                  { icon: '🕐', label: 'Best Time', value: selected.bestBuy },
                  { icon: '📅', label: 'Best Season', value: selected.season },
                  { icon: '💰', label: 'Base Price', value: `₹${selected.base}/${selected.unit}` },
                  { icon: '📊', label: '30d Trend', value: trending ? '📈 Rising' : '📉 Falling' },
                ].map((item, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '14px 16px' }}>
                    <div style={{ fontSize: '1.3rem', marginBottom: 6 }}>{item.icon}</div>
                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>{item.label}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, background: 'rgba(0,229,160,0.08)', border: '1px solid rgba(0,229,160,0.2)', borderRadius: 12, padding: '12px 16px', fontSize: '0.88rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.7 }}>
                💡 <strong style={{ color: '#00e5a0' }}>Pro Tip:</strong> {selected.tip}
              </div>
            </div>
          </div>

          {/* Right — live ticker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="glass-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--wave-cyan)' }}>📊 Live Prices</h3>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {categories.map(c => (
                    <button key={c} onClick={() => setFilter(c)} style={{ padding: '3px 10px', borderRadius: 50, border: `1px solid ${filter === c ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.12)'}`, background: filter === c ? 'rgba(0,200,232,0.15)' : 'transparent', color: filter === c ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.4)', fontSize: '0.7rem', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans,sans-serif', fontWeight: 600, textTransform: 'capitalize' }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {filtered.map(fish => {
                  const price = livePrice[fish.id] || fish.base;
                  const dir = priceDir[fish.id];
                  const isSelected = selected.id === fish.id;
                  const pct = (((price - fish.base) / fish.base) * 100).toFixed(1);
                  const up = price >= fish.base;
                  return (
                    <div key={fish.id} onClick={() => setSelected(fish)}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 14px', borderRadius: 13, cursor: 'pointer', background: isSelected ? 'rgba(0,200,232,0.12)' : 'rgba(255,255,255,0.03)', border: `1px solid ${isSelected ? 'rgba(0,200,232,0.35)' : 'rgba(255,255,255,0.06)'}`, transition: 'all 0.2s' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: '1.3rem' }}>{fish.emoji}</span>
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{fish.name}</div>
                          <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)' }}>{fish.category}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontFamily: 'JetBrains Mono,monospace', fontWeight: 700, fontSize: '0.95rem', color: dir === 'up' ? '#00e5a0' : dir === 'down' ? '#ff5757' : '#fff', transition: 'color 0.3s' }}>
                          ₹{price}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: up ? '#00e5a0' : '#ff5757' }}>
                          {up ? '▲' : '▼'} {Math.abs(pct)}%
                        </div>
                      </div>
                      <MiniChart data={histories[fish.id]?.slice(-10)} color={up ? '#00e5a0' : '#ff5757'} width={60} height={28} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Market summary */}
            <div className="glass-card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: '1rem', color: 'var(--wave-cyan)', marginBottom: 16 }}>📈 Market Summary</h3>
              {[
                { label: 'Rising', count: Object.values(livePrice).filter((p, i) => p > FISH_PRICES[i]?.base).length, color: '#00e5a0', icon: '▲' },
                { label: 'Falling', count: Object.values(livePrice).filter((p, i) => p < FISH_PRICES[i]?.base).length, color: '#ff5757', icon: '▼' },
                { label: 'Stable', count: FISH_PRICES.length - Object.values(livePrice).filter((p, i) => p !== FISH_PRICES[i]?.base).length, color: 'rgba(255,255,255,0.5)', icon: '●' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                  <span style={{ color: s.color, fontSize: '0.88rem' }}>{s.icon} {s.label}</span>
                  <span style={{ fontFamily: 'JetBrains Mono,monospace', fontWeight: 700, color: s.color }}>{s.count} fish</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
