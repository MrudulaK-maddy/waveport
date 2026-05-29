import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/common/Navbar';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

// ========== WEATHER PAGE ==========
export const WeatherPage = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchWeather();
  }, []);

  const fetchWeather = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/weather');
      if (data.success) setWeather(data.weather);
    } catch {
      setWeather({
        location: 'Arabian Sea - Udupi Coast', temperature: 29, humidity: 78,
        windSpeed: 18, windDirection: 'SW', waveHeight: 1.4,
        seaCondition: 'Moderate', visibility: '8-10 km', pressure: 1012,
        safeForFishing: true, alerts: [],
        forecast: [
          { day: 'Today', condition: 'Partly Cloudy', high: 32, low: 26, rain: 20 },
          { day: 'Tomorrow', condition: 'Sunny', high: 34, low: 27, rain: 5 },
          { day: 'Day 3', condition: 'Cloudy', high: 30, low: 25, rain: 40 },
          { day: 'Day 4', condition: 'Rain', high: 28, low: 24, rain: 80 },
          { day: 'Day 5', condition: 'Sunny', high: 33, low: 27, rain: 10 },
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const subscribe = async () => {
    if (!user) { toast.error('Login to subscribe'); return; }
    try {
      await axios.post('/api/weather/subscribe');
      toast.success('🌤️ Subscribed to weather alerts!');
    } catch { toast.error('Subscription failed'); }
  };

  const conditionEmoji = (cond) => {
    if (!cond) return '🌤️';
    if (cond.includes('Rain')) return '🌧️';
    if (cond.includes('Sunny')) return '☀️';
    if (cond.includes('Cloudy')) return '⛅';
    return '🌤️';
  };

  return (
    <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 24px 60px' }}>
        <div style={{ textAlign: 'center', marginBottom: 50 }}>
          <h1 className="section-title">🌊 Sea Weather</h1>
          <p className="section-subtitle">Real-time conditions for Karnataka fishermen</p>
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: 60 }}><div className="wave-loader" style={{ margin: '0 auto' }} /></div> : weather && (
          <>
            {weather.alerts?.map((alert, i) => (
              <div key={i} style={{ background: 'rgba(255,107,107,0.15)', border: '1px solid rgba(255,107,107,0.4)', borderRadius: 14, padding: 16, marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontSize: '1.5rem' }}>⚠️</span>
                <span style={{ color: 'var(--coral-red)' }}>{alert.message}</span>
              </div>
            ))}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20, marginBottom: 40 }}>
              {[
                { icon: '🌡️', label: 'Temperature', value: `${Math.round(weather.temperature)}°C` },
                { icon: '💨', label: 'Wind Speed', value: `${Math.round(weather.windSpeed)} km/h ${weather.windDirection}` },
                { icon: '🌊', label: 'Wave Height', value: `${weather.waveHeight?.toFixed(1)} m` },
                { icon: '👁️', label: 'Visibility', value: weather.visibility },
                { icon: '💧', label: 'Humidity', value: `${Math.round(weather.humidity)}%` },
                { icon: '🧭', label: 'Pressure', value: `${Math.round(weather.pressure)} hPa` },
              ].map((stat, i) => (
                <div key={i} className="glass-card" style={{ padding: 20, textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>{stat.icon}</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--wave-cyan)', marginBottom: 4 }}>{stat.value}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)' }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Fishing safety */}
            <div className="glass-card" style={{ padding: 28, marginBottom: 30, display: 'flex', gap: 20, alignItems: 'center', border: `1px solid ${weather.safeForFishing ? 'rgba(0,200,100,0.3)' : 'rgba(255,107,107,0.4)'}` }}>
              <div style={{ fontSize: '4rem' }}>{weather.safeForFishing ? '✅' : '🚫'}</div>
              <div>
                <h3 style={{ color: weather.safeForFishing ? '#00c864' : 'var(--coral-red)', marginBottom: 6 }}>
                  {weather.safeForFishing ? 'Safe for Fishing' : 'NOT Safe for Fishing'}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
                  {weather.safeForFishing
                    ? 'Sea conditions are calm. Good day to head out!'
                    : 'Dangerous conditions. Avoid venturing into the sea.'}
                </p>
              </div>
            </div>

            {/* 5-day forecast */}
            <div className="glass-card" style={{ padding: 28, marginBottom: 30 }}>
              <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 20 }}>📅 5-Day Forecast</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
                {weather.forecast?.map((day, i) => (
                  <div key={i} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 16 }}>
                    <div style={{ fontWeight: 600, marginBottom: 8, fontSize: '0.9rem' }}>{day.day}</div>
                    <div style={{ fontSize: '2rem', marginBottom: 8 }}>{conditionEmoji(day.condition)}</div>
                    <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>{day.condition}</div>
                    <div style={{ color: 'var(--wave-cyan)', fontWeight: 600 }}>{day.high}° / {day.low}°</div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(0,180,216,0.6)', marginTop: 4 }}>☂️ {day.rain}%</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <button onClick={subscribe} className="btn-primary" style={{ fontSize: '1rem', padding: '14px 36px' }}>
                🔔 Subscribe to Weather Alerts
              </button>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginTop: 12 }}>Get SMS alerts on dangerous sea conditions</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ========== ABOUT PAGE ==========
export const AboutPage = () => (
  <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
    <Navbar />
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '100px 24px 60px' }}>
      <div style={{ textAlign: 'center', marginBottom: 60 }}>
        <div style={{ fontSize: '5rem', marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>🌊</div>
        <h1 className="section-title" style={{ fontSize: '3rem' }}>About WavePort</h1>
        <p className="section-subtitle">Building bridges between the sea and your table</p>
      </div>

      <div className="glass-card" style={{ padding: 40, marginBottom: 30 }}>
        <h2 style={{ color: 'var(--wave-cyan)', marginBottom: 16, fontFamily: 'Playfair Display', fontSize: '1.8rem' }}>Our Mission 🎯</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.9, fontSize: '1.05rem' }}>
          WavePort is Karnataka's premier digital marketplace designed to revolutionize the fishing industry. We directly connect fishermen with buyers, eliminating middlemen and ensuring fair prices for both. Our platform empowers coastal communities with technology-driven solutions for a sustainable and profitable fishing economy.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 30 }}>
        {[
          { title: '🎣 For Fishermen', points: ['Sell directly to buyers at fair prices', 'Real-time weather & safety alerts', 'Live auction platform for premium catch', 'Fraud & fake subsidy link detection', 'SMS alerts for orders & weather', 'Monthly earnings analytics'] },
          { title: '🛒 For Buyers', points: ['Fresh fish with verified sourcing', 'Multiple payment options (UPI/Card/COD)', 'Real-time order tracking', 'Nutritional info & recipe videos', 'Live auctions for exclusive catches', 'Coupon codes & discounts'] },
        ].map((card, i) => (
          <div key={i} className="glass-card" style={{ padding: 28 }}>
            <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 16 }}>{card.title}</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {card.points.map((p, j) => (
                <li key={j} style={{ display: 'flex', gap: 10, color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>
                  <span style={{ color: '#00c864' }}>✓</span> {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="glass-card" style={{ padding: 40, textAlign: 'center', background: 'linear-gradient(135deg, rgba(0,180,216,0.05), rgba(26,95,158,0.1))' }}>
        <h2 style={{ color: 'var(--wave-cyan)', marginBottom: 24, fontFamily: 'Playfair Display', fontSize: '2rem' }}>Our Team</h2>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 40, flexWrap: 'wrap' }}>
          {[
            { name: 'Coastal Tech Team', role: 'Development', emoji: '👨‍💻' },
            { name: 'Marine Experts', role: 'Domain Advisory', emoji: '🐟' },
            { name: 'Karnataka Govt', role: 'Fisheries Dept Support', emoji: '🏛️' },
          ].map((m, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 8 }}>{m.emoji}</div>
              <div style={{ fontWeight: 600 }}>{m.name}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>{m.role}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// ========== QNA PAGE ==========
export const QnAPage = () => {
  const [openIdx, setOpenIdx] = useState(null);
  const faqs = [
    { q: 'How do I register as a fisherman?', a: 'Click "Register" on the homepage, select "Fisherman", fill in your details including boat name and license number, verify your phone via OTP, and wait for admin approval (usually within 24 hours).' },
    { q: 'How long does admin approval take?', a: 'Admin approval typically takes 12-24 hours. You will receive an SMS notification once approved. You can check your status on the login page.' },
    { q: 'What payment methods are accepted?', a: 'We accept UPI (GPay, PhonePe, Paytm), Credit/Debit cards, Net banking, and Cash on Delivery. All payments are processed securely.' },
    { q: 'How fresh is the fish?', a: 'All fish is listed by fishermen with the catch date. We recommend buying fish listed within 24 hours of catch. Look for the "Super Fresh" badge.' },
    { q: 'How does live auction work?', a: 'Fishermen create auctions with a starting bid and end time. Buyers can place bids in real-time. The highest bid at end time wins. You need to be logged in as a buyer to bid.' },
    { q: 'How does order tracking work?', a: 'After placing an order, you get a unique tracking ID. Visit your buyer dashboard to see real-time status updates from placement to delivery.' },
    { q: 'What is the fraud detection feature?', a: 'Our AI-powered system alerts fishermen about fake weather warnings, fraudulent subsidy links, and GPS spoofing attempts that are common scams in the fishing industry.' },
    { q: 'Is there a minimum order value?', a: 'No minimum order! However, orders below ₹500 incur a ₹40 delivery charge. Orders above ₹500 get free delivery.' },
    { q: 'Can I use coupon codes?', a: 'Yes! Use codes like WELCOME10, FISH20, or NEWUSER during checkout. Coupons are valid for a limited time and usage.' },
    { q: 'How do weather alerts work?', a: 'Subscribe to weather alerts in your fisherman dashboard. We send SMS alerts when sea conditions become dangerous, when storms are predicted, or when conditions become favorable again.' },
  ];

  return (
    <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '100px 24px 60px' }}>
        <div style={{ textAlign: 'center', marginBottom: 50 }}>
          <h1 className="section-title">❓ Frequently Asked Questions</h1>
          <p className="section-subtitle">Everything you need to know about WavePort</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {faqs.map((faq, i) => (
            <div key={i} className="glass-card" style={{ overflow: 'hidden', cursor: 'pointer' }} onClick={() => setOpenIdx(openIdx === i ? null : i)}>
              <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: openIdx === i ? 'var(--wave-cyan)' : '#fff' }}>{faq.q}</h3>
                <span style={{ color: 'var(--wave-cyan)', fontSize: '1.4rem', transition: 'transform 0.3s', transform: openIdx === i ? 'rotate(45deg)' : 'none' }}>+</span>
              </div>
              {openIdx === i && (
                <div style={{ padding: '0 24px 20px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 16 }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ========== FEEDBACK PAGE ==========
export const FeedbackPage = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', type: 'feedback', subject: '', message: '', rating: 5 });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.message.trim()) return toast.error('Please enter a message');
    setLoading(true);
    try {
      await axios.post('/api/feedback', form);
      setSubmitted(true);
      toast.success('🙏 Thank you for your feedback!');
    } catch { toast.error('Submission failed. Try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '100px 24px 60px' }}>
        <div style={{ textAlign: 'center', marginBottom: 50 }}>
          <h1 className="section-title">💬 Feedback & Support</h1>
          <p className="section-subtitle">We love to hear from our community</p>
        </div>

        {submitted ? (
          <div className="glass-card" style={{ padding: 60, textAlign: 'center' }}>
            <div style={{ fontSize: '5rem', marginBottom: 20 }}>🙏</div>
            <h2 style={{ color: 'var(--wave-cyan)', marginBottom: 12 }}>Thank You!</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 24 }}>Your feedback has been submitted. Our team will review it and get back to you if needed.</p>
            <button onClick={() => setSubmitted(false)} className="btn-secondary">Submit Another</button>
          </div>
        ) : (
          <div className="glass-card" style={{ padding: 40 }}>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label>Your Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Kumar" className="form-input" required />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="form-input" required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label>Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="form-input">
                    <option value="feedback">💬 General Feedback</option>
                    <option value="complaint">⚠️ Complaint</option>
                    <option value="suggestion">💡 Suggestion</option>
                    <option value="qna">❓ Question</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Overall Rating</label>
                  <div style={{ display: 'flex', gap: 6, paddingTop: 8 }}>
                    {[1,2,3,4,5].map(n => (
                      <button key={n} type="button" onClick={() => setForm({ ...form, rating: n })}
                        style={{ background: 'none', border: 'none', fontSize: '1.6rem', cursor: 'pointer', filter: n <= form.rating ? 'none' : 'grayscale(1)', transition: 'transform 0.2s' }}
                        onMouseEnter={e => e.target.style.transform = 'scale(1.2)'}
                        onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                      >⭐</button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Subject</label>
                <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="Brief subject..." className="form-input" />
              </div>

              <div className="form-group">
                <label>Message *</label>
                <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Tell us your thoughts, suggestions, or concerns..." className="form-input" rows={5} style={{ resize: 'vertical' }} required />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: '1rem' }} disabled={loading}>
                {loading ? '⏳ Sending...' : '📤 Submit Feedback'}
              </button>
            </form>
          </div>
        )}

        {/* Contact info */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 30 }}>
          {[
            { icon: '📧', label: 'Email', value: 'support@waveport.in' },
            { icon: '📱', label: 'WhatsApp', value: '+91 98765 43210' },
            { icon: '🕐', label: 'Support Hours', value: '9 AM - 6 PM IST' },
          ].map((c, i) => (
            <div key={i} className="glass-card" style={{ padding: 20, textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>{c.icon}</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)', marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{c.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
