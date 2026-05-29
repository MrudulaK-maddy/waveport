import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [glitch, setGlitch] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setGlitch(false);
    try {
      const data = await login(form, 'admin');
      toast.success('⚙️ Admin access granted');
      navigate('/admin');
    } catch (err) {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 600);
      toast.error(err.response?.data?.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 20% 50%, #0a1628 0%, #061018 50%, #020810 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden', fontFamily: 'Sora, sans-serif'
    }}>
      {/* Grid overlay */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.04,
        backgroundImage: 'linear-gradient(rgba(0,180,216,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,180,216,1) 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />

      {/* Scanlines */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.03,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,180,216,0.5) 2px, rgba(0,180,216,0.5) 4px)',
        pointerEvents: 'none'
      }} />

      {/* Corner decorations */}
      {['top-left','top-right','bottom-left','bottom-right'].map((pos, i) => (
        <div key={i} style={{
          position: 'absolute',
          [pos.includes('top') ? 'top' : 'bottom']: 30,
          [pos.includes('left') ? 'left' : 'right']: 30,
          width: 60, height: 60,
          borderTop: pos.includes('top') ? '2px solid rgba(0,180,216,0.3)' : 'none',
          borderBottom: pos.includes('bottom') ? '2px solid rgba(0,180,216,0.3)' : 'none',
          borderLeft: pos.includes('left') ? '2px solid rgba(0,180,216,0.3)' : 'none',
          borderRight: pos.includes('right') ? '2px solid rgba(0,180,216,0.3)' : 'none',
        }} />
      ))}

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: 2, height: `${20 + Math.random() * 40}px`,
          background: 'linear-gradient(to bottom, transparent, rgba(0,180,216,0.5), transparent)',
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          animation: `float ${4 + Math.random() * 4}s ease-in-out infinite`,
          animationDelay: `${Math.random() * 4}s`,
          opacity: 0.4
        }} />
      ))}

      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: 440, padding: 24 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 90, height: 90, borderRadius: 20,
            background: 'linear-gradient(135deg, rgba(0,180,216,0.2), rgba(26,95,158,0.2))',
            border: '1px solid rgba(0,180,216,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px', fontSize: '2.8rem',
            boxShadow: '0 0 40px rgba(0,180,216,0.2), inset 0 0 30px rgba(0,180,216,0.05)',
            animation: 'pulse-glow 2s ease-in-out infinite'
          }}>⚙️</div>

          <div style={{
            fontFamily: 'monospace', fontSize: '0.75rem', letterSpacing: '0.3em',
            color: 'rgba(0,180,216,0.6)', textTransform: 'uppercase', marginBottom: 8
          }}>SECURE ACCESS PORTAL</div>

          <h1 style={{
            fontFamily: 'Playfair Display, serif', fontSize: '2rem', marginBottom: 6,
            filter: glitch ? 'hue-rotate(90deg)' : 'none', transition: 'filter 0.1s'
          }}>
            Admin <span style={{ color: 'var(--wave-cyan)' }}>Console</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem' }}>
            Restricted access — Authorized personnel only
          </p>
        </div>

        {/* Login card */}
        <div style={{
          background: 'rgba(0,15,30,0.8)',
          border: '1px solid rgba(0,180,216,0.25)',
          borderRadius: 20, padding: 40,
          backdropFilter: 'blur(20px)',
          boxShadow: '0 0 60px rgba(0,180,216,0.08)',
          filter: glitch ? 'brightness(1.5)' : 'none',
          transition: 'filter 0.1s'
        }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label style={{ fontFamily: 'monospace', fontSize: '0.8rem', letterSpacing: '0.1em', color: 'rgba(0,180,216,0.8)' }}>
                &gt; ADMIN USERNAME
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(0,180,216,0.5)' }}>👤</span>
                <input
                  type="text" name="username" value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  placeholder="admin_username"
                  className="form-input"
                  style={{ paddingLeft: 44, fontFamily: 'monospace', letterSpacing: '0.05em' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontFamily: 'monospace', fontSize: '0.8rem', letterSpacing: '0.1em', color: 'rgba(0,180,216,0.8)' }}>
                &gt; SECURE PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(0,180,216,0.5)' }}>🔐</span>
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••••••"
                  className="form-input"
                  style={{ paddingLeft: 44, paddingRight: 44, fontFamily: 'monospace', letterSpacing: '0.15em' }}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(0,180,216,0.5)', fontSize: '1rem'
                }}>{showPass ? '🙈' : '👁️'}</button>
              </div>
            </div>

            {/* Status bar */}
            <div style={{
              background: 'rgba(0,180,216,0.05)', border: '1px solid rgba(0,180,216,0.15)',
              borderRadius: 8, padding: '10px 14px', marginBottom: 24,
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00c864', boxShadow: '0 0 8px #00c864' }} />
              <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                {loading ? 'AUTHENTICATING...' : 'SYSTEM READY — AWAITING CREDENTIALS'}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '14px',
                background: 'linear-gradient(135deg, rgba(0,180,216,0.2), rgba(26,95,158,0.3))',
                border: '1px solid rgba(0,180,216,0.5)',
                borderRadius: 50, color: 'var(--wave-cyan)',
                fontFamily: 'monospace', fontWeight: 700, fontSize: '0.9rem',
                letterSpacing: '0.15em', cursor: 'pointer',
                transition: 'all 0.3s',
                textTransform: 'uppercase'
              }}
              onMouseEnter={e => { e.target.style.background = 'linear-gradient(135deg, rgba(0,180,216,0.3), rgba(26,95,158,0.5))'; e.target.style.boxShadow = '0 0 20px rgba(0,180,216,0.3)'; }}
              onMouseLeave={e => { e.target.style.background = 'linear-gradient(135deg, rgba(0,180,216,0.2), rgba(26,95,158,0.3))'; e.target.style.boxShadow = 'none'; }}
            >
              {loading ? '⟳ Verifying Access...' : '▶ Initialize Session'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, fontFamily: 'monospace', fontSize: '0.75rem', color: 'rgba(255,255,255,0.2)' }}>
            All access attempts are logged and monitored
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <a href="/login" style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem', textDecoration: 'none' }}>
            ← Back to regular login
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
