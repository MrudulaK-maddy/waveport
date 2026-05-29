import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('buyer');
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [otpData, setOtpData] = useState(null);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill in all fields.');
    setLoading(true);
    try {
      const data = await login(form, role);
      toast.success(data.message);
      // Navigate based on actual user role from server response (not local role state)
      const userRole = data.user?.role;
      if (userRole === 'fisherman') navigate('/fisherman');
      else if (userRole === 'buyer') navigate('/buyer');
      else navigate('/');
    } catch (err) {
      // FIX: axios errors come through err.response.data, not err.message
      const serverData = err.response?.data;
      const msg = serverData?.message || err.message || 'Login failed. Please try again.';

      // Handle requiresOTP case — server returns 403 with requiresOTP flag
      if (serverData?.requiresOTP && serverData?.userId) {
        setOtpData({ userId: serverData.userId });
        toast('Please verify your phone number first.', { icon: '📱' });
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerify = async () => {
    if (!otp || otp.length !== 6) return toast.error('Enter 6-digit OTP');
    setOtpLoading(true);
    try {
      const { data } = await axios.post('/api/auth/verify-otp', {
        userId: otpData.userId,
        otp
      });
      if (data.success) {
        toast.success(data.message);
        setOtpData(null);
        setOtp('');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!otpData?.userId) return;
    try {
      const { data } = await axios.post('/api/auth/resend-otp', { userId: otpData.userId });
      if (data.success) toast.success('New OTP sent!');
      else toast.error(data.message);
    } catch {
      toast.error('Failed to resend OTP');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #061a3a, #0a2e5c, #0d4080)'
    }}>
      {/* Animated background */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {[...Array(20)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: `${20 + Math.random() * 60}px`,
            height: `${20 + Math.random() * 60}px`,
            borderRadius: '50%',
            background: 'rgba(0,180,216,0.05)',
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 4}s`
          }} />
        ))}
        <svg style={{ position: 'absolute', bottom: 0, width: '200%', opacity: 0.3, animation: 'wave 10s linear infinite' }} viewBox="0 0 1440 120">
          <path fill="rgba(0,180,216,0.2)" d="M0,64L60,58.7C120,53,240,43,360,48C480,53,600,75,720,80C840,85,960,75,1080,64C1200,53,1320,43,1380,37.3L1440,32L1440,120L0,120Z"/>
        </svg>
      </div>

      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: 480, padding: 24 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: '2.5rem',
            animation: 'float 3s ease-in-out infinite',
            boxShadow: '0 0 40px rgba(0,180,216,0.4)'
          }}>🐟</div>
          <h1 style={{ fontFamily: 'Playfair Display', fontSize: '2rem', marginBottom: 6 }}>
            Welcome to <span style={{ color: 'var(--wave-cyan)' }}>WavePort</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem' }}>Sign in to your account</p>
        </div>

        {/* Role Switcher */}
        <div style={{
          display: 'flex', background: 'rgba(255,255,255,0.06)',
          borderRadius: 50, padding: 4, marginBottom: 28,
          border: '1px solid rgba(0,180,216,0.2)'
        }}>
          {[
            { value: 'buyer', label: '🛒 Buyer' },
            { value: 'fisherman', label: '🎣 Fisherman' }
          ].map(r => (
            <button key={r.value} onClick={() => setRole(r.value)} style={{
              flex: 1, padding: '12px 0', border: 'none', borderRadius: 50,
              background: role === r.value ? 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))' : 'transparent',
              color: role === r.value ? '#fff' : 'rgba(255,255,255,0.55)',
              fontFamily: 'Sora, sans-serif', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.3s', fontSize: '0.9rem'
            }}>{r.label}</button>
          ))}
        </div>

        {/* OTP Verification screen */}
        {otpData ? (
          <div className="glass-card" style={{ padding: 32, textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>📱</div>
            <h3 style={{ marginBottom: 8 }}>Verify Your Phone</h3>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 24, fontSize: '0.9rem' }}>
              Enter the 6-digit OTP sent to your registered phone number
            </p>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="form-input"
              style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.3em', marginBottom: 16 }}
            />
            <button
              onClick={handleOTPVerify}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
              disabled={otpLoading}
            >
              {otpLoading ? '⏳ Verifying...' : '✅ Verify OTP'}
            </button>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
              Didn't receive?{' '}
              <button
                onClick={handleResendOTP}
                style={{ background: 'none', border: 'none', color: 'var(--wave-cyan)', cursor: 'pointer', fontFamily: 'Sora' }}
              >
                Resend OTP
              </button>
            </p>
            <button
              onClick={() => { setOtpData(null); setOtp(''); }}
              style={{ marginTop: 10, background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', fontFamily: 'Sora', fontSize: '0.8rem' }}
            >
              ← Back to login
            </button>
          </div>
        ) : (
          /* Login Form */
          <div className="glass-card" style={{ padding: 36 }}>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>📧 Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="form-input"
                  required
                  autoComplete="email"
                />
              </div>
              <div className="form-group">
                <label>🔒 Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Your password"
                    className="form-input"
                    required
                    autoComplete="current-password"
                    style={{ paddingRight: 50 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{
                      position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: '1.1rem', color: 'rgba(255,255,255,0.5)'
                    }}
                  >
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem', marginTop: 8 }}
                disabled={loading}
              >
                {loading ? '⏳ Signing in...' : `Sign In as ${role === 'buyer' ? 'Buyer' : 'Fisherman'}`}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
                New here? <Link to="/register" style={{ color: 'var(--wave-cyan)' }}>Create an account</Link>
              </p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginTop: 12 }}>
                <Link to="/admin-login" style={{ color: 'rgba(255,255,255,0.4)' }}>⚙️ Admin Login</Link>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
