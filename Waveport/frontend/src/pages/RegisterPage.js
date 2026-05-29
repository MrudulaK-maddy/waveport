import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState('buyer');
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    boatName: '', licenseNumber: '', fishingArea: '',
    address: '', city: '', pincode: '', language: 'en'
  });

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Valid email required';
    if (!form.phone.match(/^\d{10}$/)) errs.phone = 'Valid 10-digit phone required';
    if (form.password.length < 8) errs.password = 'Password must be 8+ characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (role === 'fisherman') {
      if (!form.boatName) errs.boatName = 'Boat name required';
      if (!form.licenseNumber) errs.licenseNumber = 'License number required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) { toast.error('Please fix the errors below'); return; }
    setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/register', { ...form, role });
      if (data.success) {
        if (data.autoLogin && data.token) {
          // Buyer: auto-logged in, go straight to buyer dashboard
          localStorage.setItem('waveport_token', data.token);
          axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          toast.success(data.message);
          navigate('/buyer');
        } else {
          // Fisherman: needs OTP verification
          setUserId(data.userId);
          setStep(2);
          toast.success('OTP sent! Check your backend console for the OTP code.');
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) return toast.error('Enter the 6-digit OTP');
    setOtpLoading(true);
    try {
      const { data } = await axios.post('/api/auth/verify-otp', { userId, otp });
      if (data.success) {
        toast.success('Phone verified! Await admin approval to login.');
        navigate('/login');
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
    try {
      const { data } = await axios.post('/api/auth/resend-otp', { userId });
      toast.success(data.message || 'New OTP sent!');
    } catch {
      toast.error('Failed to resend OTP');
    }
  };

  const FieldError = ({ name }) => errors[name] ? (
    <span style={{ color: '#ff6b6b', fontSize: '0.78rem', marginTop: 4, display: 'block' }}>⚠ {errors[name]}</span>
  ) : null;

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return null;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    const colors = ['#ff6b6b','#f4a261','#00b4d8','#00c864'];
    const labels = ['Weak','Fair','Good','Strong'];
    return (
      <div style={{ marginTop: 6 }}>
        <div style={{ display: 'flex', gap: 3 }}>
          {[0,1,2,3].map(i => (
            <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < score ? colors[score-1] : 'rgba(255,255,255,0.1)', transition: 'all 0.3s' }} />
          ))}
        </div>
        {score > 0 && <span style={{ fontSize: '0.72rem', color: colors[score-1] }}>{labels[score-1]}</span>}
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #061a3a 0%, #0a2e5c 50%, #0d4080 100%)', position: 'relative', overflow: 'hidden' }}>
      {/* Wave background */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <svg style={{ position: 'absolute', bottom: 0, width: '200%', opacity: 0.25, animation: 'wave 14s linear infinite' }} viewBox="0 0 1440 200">
          <path fill="rgba(0,180,216,0.4)" d="M0,100L80,90C160,80,320,60,480,70C640,80,800,110,960,115C1120,120,1280,95,1360,82L1440,70L1440,200L0,200Z"/>
        </svg>
        <svg style={{ position: 'absolute', bottom: 0, width: '200%', opacity: 0.15, animation: 'wave 10s linear infinite reverse' }} viewBox="0 0 1440 200">
          <path fill="rgba(0,180,216,0.6)" d="M0,130L80,120C160,110,320,90,480,95C640,100,800,125,960,128C1120,131,1280,108,1360,96L1440,85L1440,200L0,200Z"/>
        </svg>
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 660, margin: '0 auto', padding: '80px 24px 60px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 12, display: 'inline-block', animation: 'float 3s ease-in-out infinite' }}>🌊</div>
          <h1 style={{ fontFamily: 'Playfair Display,serif', fontSize: '2.2rem', marginBottom: 6, color: '#fff' }}>
            Join <span style={{ color: 'var(--wave-cyan)' }}>WavePort</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem' }}>
            {role === 'buyer' ? '🛒 Buyers get instant access — no approval needed!' : '🎣 Fishermen need OTP verification + admin approval'}
          </p>
        </div>

        {step === 1 ? (
          <>
            {/* Role toggle */}
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.07)', borderRadius: 50, padding: 4, marginBottom: 28, border: '1px solid rgba(0,180,216,0.2)' }}>
              {[{ value: 'buyer', label: '🛒 I want to Buy Fish', sub: 'Instant access' }, { value: 'fisherman', label: '🎣 I am a Fisherman', sub: 'Needs approval' }].map(r => (
                <button key={r.value} onClick={() => setRole(r.value)} style={{
                  flex: 1, padding: '12px 8px', border: 'none', borderRadius: 50,
                  background: role === r.value ? 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))' : 'transparent',
                  color: role === r.value ? '#fff' : 'rgba(255,255,255,0.5)',
                  fontFamily: 'Sora,sans-serif', fontWeight: 600, cursor: 'pointer',
                  transition: 'all 0.3s', fontSize: '0.88rem'
                }}>
                  <div>{r.label}</div>
                  <div style={{ fontSize: '0.7rem', opacity: 0.75, marginTop: 2 }}>{r.sub}</div>
                </button>
              ))}
            </div>

            <div className="glass-card" style={{ padding: '32px 36px' }}>
              <form onSubmit={handleSubmit}>
                {/* Personal Info */}
                <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(0,180,216,0.1)' }}>
                  <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--wave-cyan)', marginBottom: 14, fontWeight: 600 }}>Personal Information</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Full Name *</label>
                      <input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" className="form-input" />
                      <FieldError name="name" />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Phone Number *</label>
                      <input name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit number" className="form-input" />
                      <FieldError name="phone" />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginTop: 14, marginBottom: 0 }}>
                    <label>Email Address *</label>
                    <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className="form-input" />
                    <FieldError name="email" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Password *</label>
                      <div style={{ position: 'relative' }}>
                        <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="Min 8 characters" className="form-input" style={{ paddingRight: 44 }} />
                        <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', fontSize: '1rem' }}>{showPass ? '🙈' : '👁️'}</button>
                      </div>
                      {passwordStrength()}
                      <FieldError name="password" />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Confirm Password *</label>
                      <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" className="form-input" />
                      <FieldError name="confirmPassword" />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginTop: 14, marginBottom: 0 }}>
                    <label>Language</label>
                    <select name="language" value={form.language} onChange={handleChange} className="form-input">
                      <option value="en">🇬🇧 English</option>
                      <option value="kn">🇮🇳 ಕನ್ನಡ (Kannada)</option>
                      <option value="hi">🇮🇳 हिंदी (Hindi)</option>
                    </select>
                  </div>
                </div>

                {/* Role-specific fields */}
                {role === 'fisherman' && (
                  <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(0,180,216,0.1)' }}>
                    <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--wave-cyan)', marginBottom: 14, fontWeight: 600 }}>🎣 Fisherman Details</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Boat Name *</label>
                        <input name="boatName" value={form.boatName} onChange={handleChange} placeholder="Sea Rider" className="form-input" />
                        <FieldError name="boatName" />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>License Number *</label>
                        <input name="licenseNumber" value={form.licenseNumber} onChange={handleChange} placeholder="KA-2024-001" className="form-input" />
                        <FieldError name="licenseNumber" />
                      </div>
                    </div>
                    <div className="form-group" style={{ marginTop: 14, marginBottom: 0 }}>
                      <label>Fishing Area</label>
                      <input name="fishingArea" value={form.fishingArea} onChange={handleChange} placeholder="Arabian Sea - Udupi Coast" className="form-input" />
                    </div>
                  </div>
                )}

                {role === 'buyer' && (
                  <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid rgba(0,180,216,0.1)' }}>
                    <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--wave-cyan)', marginBottom: 14, fontWeight: 600 }}>🏠 Delivery Details</div>
                    <div className="form-group" style={{ marginBottom: 14 }}>
                      <label>Address *</label>
                      <input name="address" value={form.address} onChange={handleChange} placeholder="Street, House No." className="form-input" />
                      <FieldError name="address" />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>City *</label>
                        <input name="city" value={form.city} onChange={handleChange} placeholder="Udupi" className="form-input" />
                        <FieldError name="city" />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Pincode</label>
                        <input name="pincode" value={form.pincode} onChange={handleChange} placeholder="576101" className="form-input" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Info box */}
                <div style={{ background: role === 'buyer' ? 'rgba(0,200,100,0.08)' : 'rgba(0,180,216,0.08)', border: `1px solid ${role === 'buyer' ? 'rgba(0,200,100,0.25)' : 'rgba(0,180,216,0.2)'}`, borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: '0.83rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.6 }}>
                  {role === 'buyer'
                    ? '✅ Buyers get instant access. No OTP or admin approval needed!'
                    : 'ℹ️ After OTP verification, your account will be reviewed by admin. You will be notified once approved.'}
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem' }} disabled={loading}>
                  {loading ? '⏳ Creating Account...' : role === 'buyer' ? '🚀 Create Account & Login' : '📱 Register & Get OTP'}
                </button>
              </form>
              <p style={{ textAlign: 'center', marginTop: 18, color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem' }}>
                Already have an account? <Link to="/login" style={{ color: 'var(--wave-cyan)' }}>Sign In</Link>
              </p>
            </div>
          </>
        ) : (
          /* OTP Step — only shown for fishermen */
          <div className="glass-card" style={{ padding: 50, textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: 16 }}>📱</div>
            <h2 style={{ marginBottom: 8 }}>Verify Your Phone</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 8 }}>Enter the 6-digit OTP from your backend console.</p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginBottom: 28 }}>
              (In production this goes to your phone. For now, check the terminal running <code style={{ color: 'var(--wave-cyan)' }}>npm run dev</code>)
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
              {[...Array(6)].map((_, i) => (
                <input key={i} id={`otp-${i}`} type="text" maxLength={1}
                  value={otp[i] || ''}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, '');
                    const arr = otp.split('');
                    arr[i] = val;
                    setOtp(arr.join(''));
                    if (val && i < 5) document.getElementById(`otp-${i+1}`)?.focus();
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Backspace' && !otp[i] && i > 0) document.getElementById(`otp-${i-1}`)?.focus();
                  }}
                  style={{ width: 50, height: 54, textAlign: 'center', fontSize: '1.4rem', fontWeight: 700, background: 'rgba(0,180,216,0.1)', border: '1px solid rgba(0,180,216,0.35)', borderRadius: 10, color: '#fff', outline: 'none', fontFamily: 'Sora' }}
                />
              ))}
            </div>
            <button onClick={handleVerifyOTP} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, marginBottom: 14 }} disabled={otpLoading}>
              {otpLoading ? '⏳ Verifying...' : '✅ Verify OTP'}
            </button>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem' }}>
              Didn't get it?{' '}
              <button onClick={handleResendOTP} style={{ background: 'none', border: 'none', color: 'var(--wave-cyan)', cursor: 'pointer', fontFamily: 'Sora' }}>Resend OTP</button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;
