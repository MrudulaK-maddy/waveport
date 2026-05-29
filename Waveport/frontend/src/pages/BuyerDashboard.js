import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import { useAuth } from '../context/AuthContext';

// === ORDER HISTORY ===
const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get('/api/orders/my-orders');
        if (data.success) setOrders(data.orders);
      } catch {
        // Mock orders
        setOrders([
          { _id: 'o1', trackingId: 'WPA3F2K9', items: [{ fishName: 'Rohu', quantity: 2, unit: 'kg', pricePerUnit: 180, totalPrice: 360 }], totalAmount: 400, paymentMethod: 'upi', orderStatus: 'delivered', createdAt: new Date(Date.now() - 2*24*60*60*1000).toISOString(), deliveryAddress: { street: '12 Market St', city: 'Udupi' }, statusHistory: [{ status: 'placed', timestamp: new Date(Date.now() - 2*24*60*60*1000) }, { status: 'delivered', timestamp: new Date(Date.now() - 24*60*60*1000) }] },
          { _id: 'o2', trackingId: 'WPB7M1X4', items: [{ fishName: 'Tiger Prawns', quantity: 1, unit: 'kg', pricePerUnit: 520, totalPrice: 520 }, { fishName: 'Pomfret', quantity: 0.5, unit: 'kg', pricePerUnit: 450, totalPrice: 225 }], totalAmount: 785, paymentMethod: 'card', orderStatus: 'dispatched', createdAt: new Date(Date.now() - 6*60*60*1000).toISOString(), deliveryAddress: { street: '5 Beach Road', city: 'Mangalore' }, statusHistory: [{ status: 'placed', timestamp: new Date(Date.now() - 6*60*60*1000) }, { status: 'dispatched', timestamp: new Date(Date.now() - 2*60*60*1000) }] },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const statusSteps = ['placed', 'confirmed', 'processing', 'dispatched', 'delivered'];
  const statusColor = { placed: 'var(--wave-cyan)', confirmed: 'var(--sand-gold)', processing: '#a855f7', dispatched: '#3b82f6', delivered: '#00c864', cancelled: 'var(--coral-red)' };

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="wave-loader" style={{ margin: '0 auto' }} /></div>;

  return (
    <div>
      <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', marginBottom: 30 }}>📦 Order History</h2>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <div style={{ fontSize: '5rem', marginBottom: 16 }}>📦</div>
          <h3 style={{ color: 'var(--wave-cyan)' }}>No orders yet</h3>
          <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 20 }}>Browse our marketplace to place your first order!</p>
          <Link to="/marketplace" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => (
            <div key={order._id} className="glass-card" style={{ overflow: 'hidden' }}>
              {/* Order header */}
              <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: 2 }}>Tracking ID</div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--wave-cyan)' }}>{order.trackingId}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: 2 }}>Placed On</div>
                    <div style={{ fontSize: '0.9rem' }}>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: 2 }}>Payment</div>
                    <div style={{ fontSize: '0.9rem', textTransform: 'uppercase' }}>{order.paymentMethod}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--sand-gold)', fontFamily: 'Playfair Display' }}>₹{order.totalAmount}</span>
                  <span style={{ padding: '5px 14px', borderRadius: 50, fontSize: '0.8rem', fontWeight: 600, background: `${statusColor[order.orderStatus]}20`, color: statusColor[order.orderStatus], border: `1px solid ${statusColor[order.orderStatus]}40` }}>
                    {order.orderStatus?.toUpperCase()}
                  </span>
                  <button onClick={() => setSelected(selected === order._id ? null : order._id)} style={{ background: 'none', border: 'none', color: 'var(--wave-cyan)', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'Sora' }}>
                    {selected === order._id ? 'Hide ▲' : 'Details ▼'}
                  </button>
                </div>
              </div>

              {/* Items preview */}
              <div style={{ padding: '14px 24px', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {order.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '6px 12px' }}>
                    <span>🐟</span>
                    <span style={{ fontSize: '0.85rem' }}>{item.fishName} × {item.quantity}{item.unit}</span>
                    <span style={{ color: 'var(--sand-gold)', fontWeight: 600, fontSize: '0.85rem' }}>₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>

              {/* Expanded details */}
              {selected === order._id && (
                <div style={{ padding: '20px 24px', borderTop: '1px solid rgba(255,255,255,0.07)', background: 'rgba(0,0,0,0.2)' }}>
                  {/* Progress bar */}
                  <div style={{ marginBottom: 24 }}>
                    <h4 style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 16, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order Progress</h4>
                    <div style={{ display: 'flex', gap: 0, alignItems: 'center' }}>
                      {statusSteps.map((step, i) => {
                        const currentIdx = statusSteps.indexOf(order.orderStatus);
                        const done = i <= currentIdx;
                        return (
                          <React.Fragment key={step}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                              <div style={{
                                width: 32, height: 32, borderRadius: '50%',
                                background: done ? 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))' : 'rgba(255,255,255,0.1)',
                                border: `2px solid ${done ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.2)'}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem',
                                transition: 'all 0.3s'
                              }}>
                                {done ? '✓' : i + 1}
                              </div>
                              <span style={{ fontSize: '0.7rem', color: done ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.35)', textTransform: 'capitalize', whiteSpace: 'nowrap' }}>{step}</span>
                            </div>
                            {i < statusSteps.length - 1 && (
                              <div style={{ flex: 1, height: 2, background: i < currentIdx ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.1)', margin: '0 4px', marginBottom: 24, transition: 'all 0.3s' }} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  {/* Delivery info */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <h4 style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 8, fontSize: '0.8rem', textTransform: 'uppercase' }}>Delivery Address</h4>
                      <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>{order.deliveryAddress?.street}, {order.deliveryAddress?.city}</p>
                    </div>
                    {order.statusHistory && (
                      <div>
                        <h4 style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 8, fontSize: '0.8rem', textTransform: 'uppercase' }}>Status History</h4>
                        {order.statusHistory.slice(-3).map((h, i) => (
                          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                            <span style={{ color: 'var(--wave-cyan)', fontSize: '0.75rem' }}>●</span>
                            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', textTransform: 'capitalize' }}>
                              {h.status} — {new Date(h.timestamp).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// === FISH CATCHING GAME — Improved ===
const FishGame = () => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('waveport_highscore') || 0));
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState('idle');
  const [level, setLevel] = useState(1);
  const [combo, setCombo] = useState(0);
  const [levelUpMsg, setLevelUpMsg] = useState('');
  // All mutable game state lives here — never stale inside rAF
  const g = useRef({
    fish: [], particles: [], score: 0, lives: 3, level: 1,
    speed: 1.0, animId: null, spawnTimer: null, running: false,
    combo: 0, mouseX: 0, mouseY: 0, waveT: 0
  });

  const FISH_DATA = [
    { emoji: '🐟', points: 10, size: 38, color: '#00b4d8' },
    { emoji: '🐠', points: 15, size: 36, color: '#f4a261' },
    { emoji: '🦐', points: 20, size: 30, color: '#ff9f7f' },
    { emoji: '🦑', points: 25, size: 42, color: '#a78bfa' },
    { emoji: '🐡', points: 30, size: 40, color: '#fbbf24' },
    { emoji: '🦞', points: 40, size: 44, color: '#ef4444' },
    { emoji: '🦀', points: 35, size: 38, color: '#f97316' },
    { emoji: '⭐', points: 50, size: 34, color: '#facc15' }, // bonus star
  ];

  const spawnFish = () => {
    if (!g.current.running) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const lvl = g.current.level;

    // Occasionally spawn bomb
    const isBomb = Math.random() < Math.min(0.12 + lvl * 0.018, 0.3);
    // Occasionally spawn bonus star
    const isStar = !isBomb && Math.random() < 0.06;

    const fromLeft = Math.random() < 0.5;
    const fishInfo = isBomb
      ? { emoji: '💣', points: 0, size: 38, color: '#ff4444', isBomb: true }
      : isStar
        ? { ...FISH_DATA[7], isBomb: false }
        : { ...FISH_DATA[Math.floor(Math.random() * 7)], isBomb: false };

    const baseSpeed = (2.2 + Math.random() * 1.8) * g.current.speed;
    const swimY = 40 + Math.random() * (canvas.height - 120);

    g.current.fish.push({
      id: Date.now() + Math.random(),
      x: fromLeft ? -60 : canvas.width + 60,
      y: swimY,
      vx: fromLeft ? baseSpeed : -baseSpeed,
      vy: (Math.random() - 0.5) * 0.6,
      wobble: Math.random() * Math.PI * 2,
      ...fishInfo
    });

    const delay = Math.max(350, 1400 - lvl * 90);
    g.current.spawnTimer = setTimeout(spawnFish, delay);
  };

  const spawnParticles = (x, y, color, count = 8) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 2 + Math.random() * 4;
      g.current.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        color,
        size: 4 + Math.random() * 6
      });
    }
  };

  const drawOceanBg = (ctx, W, H, t) => {
    // Deep ocean gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#040d1a');
    grad.addColorStop(0.5, '#061a3a');
    grad.addColorStop(1, '#0a2e5c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Bubbles
    ctx.fillStyle = 'rgba(0,180,216,0.12)';
    for (let i = 0; i < 6; i++) {
      const bx = (W * 0.1 * i + t * 20) % W;
      const by = H - ((t * 30 * (i + 1)) % H);
      const br = 3 + i * 1.5;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Light rays from top
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const rayX = W * (0.1 + i * 0.2) + Math.sin(t * 0.4 + i) * 20;
      const rayGrad = ctx.createLinearGradient(rayX, 0, rayX + 30, H * 0.6);
      rayGrad.addColorStop(0, 'rgba(0,180,216,0.06)');
      rayGrad.addColorStop(1, 'rgba(0,180,216,0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(rayX - 10, 0);
      ctx.lineTo(rayX + 40, 0);
      ctx.lineTo(rayX + 20, H * 0.6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Sand / sea floor
    const floorGrad = ctx.createLinearGradient(0, H - 30, 0, H);
    floorGrad.addColorStop(0, 'rgba(244,162,97,0.25)');
    floorGrad.addColorStop(1, 'rgba(244,162,97,0.55)');
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(0, H - 20);
    for (let x = 0; x <= W; x += 20) {
      ctx.lineTo(x, H - 20 + Math.sin(x * 0.08 + t) * 5);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();

    // Water surface shimmer
    ctx.strokeStyle = 'rgba(0,180,216,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    for (let x = 0; x <= W; x += 8) {
      ctx.lineTo(x, 28 + Math.sin(x * 0.04 + t * 2) * 5 + Math.sin(x * 0.09 + t * 1.3) * 3);
    }
    ctx.stroke();
  };

  const gameLoop = () => {
    if (!g.current.running) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const state = g.current;
    state.waveT += 0.016;
    const t = state.waveT;

    ctx.clearRect(0, 0, W, H);
    drawOceanBg(ctx, W, H, t);

    // Net cursor
    if (state.mouseX > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0,180,216,0.7)';
      ctx.lineWidth = 1.5;
      const nr = 28;
      ctx.beginPath();
      ctx.arc(state.mouseX, state.mouseY, nr, 0, Math.PI * 2);
      ctx.stroke();
      // Net lines
      for (let a = 0; a < Math.PI; a += Math.PI / 4) {
        ctx.beginPath();
        ctx.moveTo(state.mouseX + Math.cos(a) * nr, state.mouseY + Math.sin(a) * nr);
        ctx.lineTo(state.mouseX - Math.cos(a) * nr, state.mouseY - Math.sin(a) * nr);
        ctx.globalAlpha = 0.35;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    // Update + draw fish
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of state.fish) {
      f.x += f.vx;
      f.y += f.vy + Math.sin(t * 2.5 + f.wobble) * 0.4;
      f.wobble += 0.04;

      ctx.save();
      ctx.font = `${f.size}px Arial`;
      // Flip if going right
      if (f.vx > 0) {
        ctx.scale(-1, 1);
        ctx.fillText(f.emoji, -f.x, f.y);
      } else {
        ctx.fillText(f.emoji, f.x, f.y);
      }
      // Glow for special fish
      if (!f.isBomb && f.points >= 30) {
        ctx.shadowColor = f.color;
        ctx.shadowBlur = 12;
        if (f.vx > 0) ctx.fillText(f.emoji, -f.x, f.y);
        else ctx.fillText(f.emoji, f.x, f.y);
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }

    // Remove fish off screen — lose life if fish (not bomb)
    const offScreen = state.fish.filter(f => f.x < -80 || f.x > W + 80);
    offScreen.forEach(f => {
      if (!f.isBomb) {
        state.lives--;
        state.combo = 0;
        setLives(state.lives);
        setCombo(0);
        if (state.lives <= 0) { endGame(); return; }
      }
    });
    state.fish = state.fish.filter(f => f.x >= -80 && f.x <= W + 80);

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= 0.04;
      if (p.life <= 0) { state.particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Score display on canvas
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 14px Sora, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${state.score}`, 12, 20);
    ctx.textAlign = 'right';
    ctx.fillText(`Lvl ${state.level}`, W - 12, 20);

    state.animId = requestAnimationFrame(gameLoop);
  };

  const startGame = () => {
    const state = g.current;
    clearTimeout(state.spawnTimer);
    cancelAnimationFrame(state.animId);
    state.fish = []; state.particles = [];
    state.score = 0; state.lives = 3; state.level = 1;
    state.speed = 1.0; state.running = true; state.combo = 0;
    state.waveT = 0;
    setScore(0); setLives(3); setLevel(1); setCombo(0); setLevelUpMsg('');
    setGameState('playing');
    spawnFish();
    gameLoop();
  };

  const endGame = () => {
    const state = g.current;
    state.running = false;
    clearTimeout(state.spawnTimer);
    cancelAnimationFrame(state.animId);
    setGameState('gameover');
    if (state.score > Number(localStorage.getItem('waveport_highscore') || 0)) {
      localStorage.setItem('waveport_highscore', state.score);
      setHighScore(state.score);
      toast.success(`🏆 New High Score: ${state.score}!`);
    }
  };

  const handleCanvasClick = (e) => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;
    const state = g.current;

    const hitIdx = state.fish.findIndex(f => Math.hypot(f.x - cx, f.y - cy) < f.size * 0.85);
    if (hitIdx === -1) return;
    const hit = state.fish[hitIdx];
    state.fish.splice(hitIdx, 1);

    if (hit.isBomb) {
      state.lives--;
      state.combo = 0;
      spawnParticles(cx, cy, '#ff4444', 10);
      setLives(state.lives);
      setCombo(0);
      if (state.lives <= 0) endGame();
    } else {
      state.combo++;
      const multiplier = Math.min(state.combo, 5);
      const pts = hit.points * state.level * multiplier;
      state.score += pts;
      spawnParticles(cx, cy, hit.color, 10);
      setScore(state.score);
      setCombo(state.combo);
      // Level up every 150 pts
      const newLevel = Math.floor(state.score / 150) + 1;
      if (newLevel > state.level) {
        state.level = newLevel;
        state.speed = 1.0 + (newLevel - 1) * 0.22;
        setLevel(newLevel);
        setLevelUpMsg(`⚡ Level ${newLevel}!`);
        setTimeout(() => setLevelUpMsg(''), 1500);
      }
    }
  };

  const handleMouseMove = (e) => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    g.current.mouseX = (e.clientX - rect.left) * scaleX;
    g.current.mouseY = (e.clientY - rect.top) * scaleY;
  };

  const handleMouseLeave = () => { g.current.mouseX = 0; g.current.mouseY = 0; };

  useEffect(() => {
    return () => {
      g.current.running = false;
      clearTimeout(g.current.spawnTimer);
      cancelAnimationFrame(g.current.animId);
    };
  }, []);

  const hearts = Array.from({ length: 3 }, (_, i) => i < lives ? '❤️' : '🖤');

  return (
    <div style={{ maxWidth: 640 }}>
      <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', marginBottom: 6 }}>🎮 Fish Catching Game</h2>
      <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 20, fontSize: '0.88rem' }}>
        Click fish to catch 🐟 — avoid bombs 💣 — build combos for big points!
      </p>

      {/* Scoreboard */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Score', value: score, color: 'var(--wave-cyan)' },
          { label: 'Lives', value: hearts.join(''), color: '#ff6b6b' },
          { label: 'Level', value: `⚡${level}`, color: 'var(--sand-gold)' },
          { label: 'Combo', value: combo > 1 ? `×${combo}` : '–', color: '#a78bfa' },
          { label: 'Best', value: highScore, color: '#00c864' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,180,216,0.2)', borderRadius: 12, padding: '10px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Canvas */}
      <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', border: '2px solid rgba(0,180,216,0.3)' }}>
        <canvas
          ref={canvasRef}
          width={560}
          height={380}
          onClick={handleCanvasClick}
          style={{ display: 'block', cursor: gameState === 'playing' ? 'crosshair' : 'default', width: '100%' }}
        />

        {/* Overlay screens */}
        {gameState !== 'playing' && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(6,26,58,0.92)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            {gameState === 'idle' ? (
              <>
                <div style={{ fontSize: '4rem' }}>🎣</div>
                <h3 style={{ fontSize: '1.6rem', fontFamily: 'Playfair Display' }}>Fish Catcher</h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', maxWidth: 300 }}>Click fish to score points. Avoid bombs! Fish escaping = lose a life.</p>
                <button onClick={startGame} className="btn-primary" style={{ padding: '12px 32px', fontSize: '1rem' }}>🚀 Start Game</button>
              </>
            ) : (
              <>
                <div style={{ fontSize: '4rem' }}>💀</div>
                <h3 style={{ fontSize: '1.6rem', fontFamily: 'Playfair Display' }}>Game Over!</h3>
                <p style={{ color: 'rgba(255,255,255,0.6)' }}>Final Score: <span style={{ color: 'var(--sand-gold)', fontWeight: 700 }}>{score}</span></p>
                {score >= highScore && score > 0 && <p style={{ color: '#00c864' }}>🏆 New High Score!</p>}
                <button onClick={startGame} className="btn-primary" style={{ padding: '12px 32px', fontSize: '1rem' }}>🔄 Play Again</button>
              </>
            )}
          </div>
        )}
      </div>
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem', marginTop: 10, textAlign: 'center' }}>
        🐟 = +{10 * level} pts | 💣 = -1 life | Level up every 100 points
      </p>
    </div>
  );
};

// === BUYER PROFILE ===
const BuyerProfile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '', city: user?.city || '', pincode: user?.pincode || '' });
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
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, var(--sand-gold), var(--coral-red))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>🛒</div>
          <div>
            <h3 style={{ fontSize: '1.3rem' }}>{user?.name}</h3>
            <div style={{ color: 'var(--sand-gold)', fontSize: '0.85rem' }}>Buyer • {user?.isApproved ? '✅ Verified' : '⏳ Pending'}</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>{user?.email}</div>
          </div>
        </div>
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[{ label: 'Full Name', key: 'name' }, { label: 'Phone', key: 'phone' }, { label: 'City', key: 'city' }, { label: 'Pincode', key: 'pincode' }].map(f => (
              <div key={f.key} className="form-group">
                <label>{f.label}</label>
                <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className="form-input" />
              </div>
            ))}
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Delivery Address</label>
              <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="form-input" placeholder="Street, House No." />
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

// === MAIN BUYER DASHBOARD ===
const BuyerDashboard = () => {
  const { user } = useAuth();

  const links = [
    { to:'/buyer', icon:'📊', label:'Overview', exact:true },
    { to:'/buyer/orders', icon:'📦', label:'My Orders' },
    { to:'/buyer/game', icon:'🎮', label:'Fish Game' },
    { to:'/buyer/profile', icon:'👤', label:'Profile' },
    { to:'/marketplace', icon:'🐟', label:'Marketplace' },
    { to:'/auctions', icon:'🔨', label:'Auctions' },
    { to:'/cart', icon:'🛒', label:'My Cart' },
  ];

  return (
    <div style={{ background:'var(--dark-depth)', minHeight:'100vh' }}>
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar links={links} userInfo={{ icon:'🛒', name:user?.name, role:'Buyer' }} />
        <main className="dashboard-content">
          <Routes>
            <Route path="/" element={
              <div style={{ animation:'fadeInUp 0.5s ease both' }}>
                <div style={{ marginBottom:28 }}>
                  <h2 style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'clamp(1.6rem,3vw,2.2rem)', marginBottom:4 }}>
                    👋 Welcome back, <span style={{ color:'var(--wave-cyan)' }}>{user?.name?.split(' ')[0]}</span>
                  </h2>
                  <p style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.9rem' }}>Your fish shopping dashboard</p>
                </div>

                {/* Stats */}
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(175px,1fr))', gap:14, marginBottom:22 }}>
                  {[
                    { icon:'📦', label:'Total Orders', value:'12', color:'rgba(0,200,232,0.14)', border:'rgba(0,200,232,0.25)' },
                    { icon:'🐟', label:'Fish Bought', value:'48.5 kg', color:'rgba(0,229,160,0.12)', border:'rgba(0,229,160,0.25)' },
                    { icon:'💰', label:'Total Spent', value:'₹12,840', color:'rgba(255,200,107,0.12)', border:'rgba(255,200,107,0.25)' },
                    { icon:'🎮', label:'High Score', value:localStorage.getItem('waveport_highscore')||'0', color:'rgba(155,93,229,0.12)', border:'rgba(155,93,229,0.25)' },
                  ].map((s,i) => (
                    <div key={i} className="stat-card" style={{ background:s.color, border:`1px solid ${s.border}` }}>
                      <div className="stat-icon" style={{ background:'rgba(255,255,255,0.07)', borderRadius:12 }}>{s.icon}</div>
                      <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
                    </div>
                  ))}
                </div>

                {/* Quick actions + recent order */}
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:16, marginBottom:18 }}>
                  <div className="glass-card" style={{ padding:22 }}>
                    <h3 style={{ color:'var(--wave-cyan)', marginBottom:14, fontSize:'1rem' }}>🚀 Quick Actions</h3>
                    <div style={{ display:'flex', flexDirection:'column', gap:9 }}>
                      <Link to="/marketplace" className="btn-primary" style={{ justifyContent:'center' }}>🐟 Browse Fish</Link>
                      <Link to="/auctions" className="btn-secondary" style={{ justifyContent:'center' }}>🔨 View Auctions</Link>
                      <Link to="/buyer/game" className="btn-secondary" style={{ justifyContent:'center' }}>🎮 Play Fish Game</Link>
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding:22 }}>
                    <h3 style={{ color:'var(--wave-cyan)', marginBottom:14, fontSize:'1rem' }}>📍 Recent Order</h3>
                    <div style={{ background:'rgba(255,255,255,0.04)', borderRadius:12, padding:14, marginBottom:10 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                        <span style={{ fontFamily:'JetBrains Mono,monospace', color:'var(--wave-cyan)', fontSize:'0.82rem' }}>WPA3F2K9</span>
                        <span className="badge badge-success">Delivered</span>
                      </div>
                      <div style={{ color:'rgba(255,255,255,0.55)', fontSize:'0.83rem' }}>Rohu 2kg, Pomfret 1kg</div>
                      <div style={{ color:'var(--sand-gold)', fontWeight:700, marginTop:5, fontFamily:'Cormorant Garamond,serif', fontSize:'1.1rem' }}>₹1,260</div>
                    </div>
                    <Link to="/buyer/orders" style={{ display:'block', textAlign:'center', color:'var(--wave-cyan)', fontSize:'0.83rem' }}>View All Orders →</Link>
                  </div>
                </div>

                {/* Coupons */}
                <div className="glass-card" style={{ padding:22, background:'linear-gradient(135deg,rgba(0,200,232,0.06),rgba(15,52,96,0.08))', border:'1px solid rgba(0,200,232,0.22)' }}>
                  <h3 style={{ marginBottom:12, fontSize:'1rem' }}>🎟️ Available Coupons</h3>
                  <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                    {[{code:'WELCOME10',desc:'10% off first order'},{code:'FISH20',desc:'₹20 off on ₹300+'},{code:'NEWUSER',desc:'Free delivery'}].map((c,i) => (
                      <div key={i} style={{ background:'rgba(0,200,232,0.09)', border:'1px dashed rgba(0,200,232,0.38)', borderRadius:10, padding:'8px 14px', cursor:'pointer' }}
                        onClick={() => { navigator.clipboard?.writeText(c.code); toast.success(`Copied ${c.code}!`); }}>
                        <div style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:700, color:'var(--wave-cyan)', fontSize:'0.85rem' }}>{c.code}</div>
                        <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.45)', marginTop:2 }}>{c.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            } />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/game" element={<FishGame />} />
            <Route path="/profile" element={<BuyerProfile />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default BuyerDashboard;
