import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import '../styles/global.css';

const features = [
  { icon: '🎣', title: 'Live Fish Market', desc: 'Browse fresh catch from local fishermen, updated in real-time every morning.' },
  { icon: '⚡', title: 'Live Auctions', desc: 'Bid on premium catches before they hit the open market.' },
  { icon: '🌤️', title: 'Weather Alerts', desc: 'Real-time sea conditions and SMS safety alerts for fishermen.' },
  { icon: '🔒', title: 'Verified Sellers', desc: 'All fishermen are admin-verified before they can list.' },
  { icon: '🛡️', title: 'Fraud Detection', desc: 'AI-powered detection of fake subsidy links and scams.' },
  { icon: '📦', title: 'Order Tracking', desc: 'Real-time tracking from the sea to your doorstep.' },
];

const stats = [
  { value: '2,500+', label: 'Fishermen' },
  { value: '15,000+', label: 'Happy Buyers' },
  { value: '50,000+', label: 'Orders Delivered' },
  { value: '98%', label: 'Satisfaction' },
];

const fishSpecials = [
  { name: 'Rohu', price: '₹180/kg', tag: 'Bestseller', emoji: '🐟', color: '#00b4d8' },
  { name: 'Pomfret', price: '₹450/kg', tag: 'Premium', emoji: '🐠', color: '#f4a261' },
  { name: 'Tiger Prawns', price: '₹520/kg', tag: 'Fresh', emoji: '🦐', color: '#ff6b6b' },
  { name: 'Kingfish', price: '₹380/kg', tag: 'Popular', emoji: '🐡', color: '#90e0ef' },
];

const testimonials = [
  { name: 'Rajan Kumar', role: 'Fisherman, Udupi', text: 'WavePort helped me sell directly to buyers at better prices. No middlemen needed anymore!', avatar: '👨‍🦳' },
  { name: 'Priya Shetty', role: 'Buyer, Mangalore', text: 'Fresh fish delivered to my door. The quality is amazing and I can track every order!', avatar: '👩' },
  { name: 'Mohammed Ali', role: 'Fisherman, Karwar', text: 'The weather alerts saved my boat from a storm last month. This app is a true lifesaver.', avatar: '🧔' },
];

export default function HomePage() {
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setTestimonialIdx(i => (i + 1) % testimonials.length), 4500);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ background: '#040d1a', minHeight: '100vh', overflowX: 'hidden' }}>
      <Navbar />

      {/* ── HERO: Ocean Video ── */}
      <section style={{ position: 'relative', height: '100vh', minHeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>

        {/* Ocean video background — free Pexels embed */}
        <video
          ref={videoRef}
          autoPlay muted loop playsInline
          onCanPlay={() => setVideoLoaded(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, filter: 'brightness(0.45) saturate(1.4)' }}
          poster="https://images.pexels.com/photos/1007836/pexels-photo-1007836.jpeg?auto=compress&w=1600"
        >
          {/* Multiple sources for broad browser support */}
          <source src="https://videos.pexels.com/video-files/1409899/1409899-hd_1920_1080_25fps.mp4" type="video/mp4" />
          <source src="https://videos.pexels.com/video-files/856327/856327-hd_1920_1080_30fps.mp4" type="video/mp4" />
        </video>

        {/* Gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(4,13,26,0.3) 0%, rgba(4,13,26,0.1) 40%, rgba(4,13,26,0.7) 85%, rgba(4,13,26,1) 100%)', zIndex: 1 }} />

        {/* Animated wave at bottom */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 2, lineHeight: 0 }}>
          <svg viewBox="0 0 1440 90" style={{ width: '100%', display: 'block' }}>
            <path fill="rgba(0,180,216,0.18)" d="M0,40L60,48C120,56,240,72,360,68C480,64,600,40,720,34C840,28,960,40,1080,46C1200,52,1320,50,1380,49L1440,48L1440,90L0,90Z"/>
            <path fill="rgba(0,180,216,0.10)" d="M0,60L80,52C160,44,320,28,480,32C640,36,800,60,960,64C1120,68,1280,52,1360,44L1440,36L1440,90L0,90Z"/>
          </svg>
        </div>

        {/* Hero content */}
        <div style={{ position: 'relative', zIndex: 3, textAlign: 'center', maxWidth: 820, padding: '0 24px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 20px', borderRadius: 50, background: 'rgba(0,180,216,0.18)', border: '1px solid rgba(0,180,216,0.4)', marginBottom: 28, fontSize: '0.85rem', color: 'var(--wave-cyan)', fontWeight: 600, backdropFilter: 'blur(8px)', animation: 'fadeInUp 0.5s ease both' }}>
            🌊 Karnataka's #1 Smart Fisheries Platform
          </div>

          <h1 style={{ fontFamily: 'Playfair Display,serif', fontSize: 'clamp(2.6rem,7vw,5.2rem)', fontWeight: 900, lineHeight: 1.08, marginBottom: 22, color: '#fff', animation: 'fadeInUp 0.6s 0.1s ease both', textShadow: '0 4px 30px rgba(0,0,0,0.5)' }}>
            Fresh Fish,{' '}
            <span style={{ background: 'linear-gradient(135deg, #00b4d8, #90e0ef)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Straight from Sea
            </span>
          </h1>

          <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.82)', marginBottom: 40, lineHeight: 1.75, maxWidth: 620, margin: '0 auto 40px', animation: 'fadeInUp 0.6s 0.2s ease both', textShadow: '0 2px 10px rgba(0,0,0,0.4)' }}>
            Connecting Karnataka's fishermen directly with buyers — fair prices, live auctions, real-time tracking and smart sea-safety tools.
          </p>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeInUp 0.6s 0.3s ease both' }}>
            <Link to="/marketplace" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 36px', boxShadow: '0 8px 30px rgba(0,180,216,0.4)' }}>
              🛒 Shop Fresh Fish
            </Link>
            <Link to="/register" className="btn-secondary" style={{ fontSize: '1rem', padding: '14px 36px', backdropFilter: 'blur(8px)', background: 'rgba(255,255,255,0.07)' }}>
              🎣 Join as Fisherman
            </Link>
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 48, marginTop: 64, flexWrap: 'wrap', animation: 'fadeInUp 0.6s 0.4s ease both' }}>
            {stats.map((s, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '2.2rem', fontWeight: 800, color: 'var(--wave-cyan)', textShadow: '0 0 20px rgba(0,180,216,0.5)' }}>{s.value}</div>
                <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.82rem', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: 100, left: '50%', transform: 'translateX(-50%)', zIndex: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, animation: 'float 2s ease-in-out infinite' }}>
          <div style={{ width: 24, height: 38, border: '2px solid rgba(0,180,216,0.5)', borderRadius: 12, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 4 }}>
            <div style={{ width: 4, height: 10, background: 'var(--wave-cyan)', borderRadius: 2, animation: 'float 1.5s ease-in-out infinite' }} />
          </div>
          <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Scroll</span>
        </div>
      </section>

      {/* ── FEATURED FISH ── */}
      <section style={{ padding: '80px 40px', background: 'rgba(4,13,26,1)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 50 }}>
            <h2 className="section-title">Today's Fresh Catch</h2>
            <p className="section-subtitle">Sourced from Karnataka's coastal waters this morning</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 24, marginBottom: 40 }}>
            {fishSpecials.map((fish, i) => (
              <Link to="/marketplace" key={i} style={{ textDecoration: 'none' }}>
                <div className="glass-card" style={{ padding: 0, overflow: 'hidden', transition: 'all 0.35s', cursor: 'pointer' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.borderColor = fish.color + '60'; e.currentTarget.style.boxShadow = `0 20px 50px ${fish.color}20`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.boxShadow = 'none'; }}>
                  {/* Color band top */}
                  <div style={{ height: 6, background: `linear-gradient(90deg, ${fish.color}, ${fish.color}88)` }} />
                  <div style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: 12, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))', transition: 'transform 0.3s' }}
                      onMouseEnter={e => e.target.style.transform = 'scale(1.15) rotate(-5deg)'}
                      onMouseLeave={e => e.target.style.transform = 'scale(1) rotate(0)'}>{fish.emoji}</div>
                    <span style={{ background: fish.color + '22', color: fish.color, border: `1px solid ${fish.color}44`, borderRadius: 50, padding: '3px 12px', fontSize: '0.72rem', fontWeight: 700, marginBottom: 10 }}>{fish.tag}</span>
                    <h3 style={{ fontSize: '1.15rem', marginBottom: 6, color: '#fff' }}>{fish.name}</h3>
                    <div style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.35rem', fontWeight: 700, color: fish.color }}>{fish.price}</div>
                    <button className="btn-primary" style={{ marginTop: 16, width: '100%', justifyContent: 'center', fontSize: '0.85rem', padding: '10px', background: `linear-gradient(135deg, ${fish.color}, ${fish.color}88)` }}>
                      View & Buy
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div style={{ textAlign: 'center' }}>
            <Link to="/marketplace" className="btn-secondary" style={{ fontSize: '1rem', padding: '12px 32px' }}>View All 12+ Fish →</Link>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: '80px 40px', background: 'linear-gradient(180deg, #040d1a, #061a3a)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 className="section-title">Why WavePort?</h2>
            <p className="section-subtitle">The smartest way to connect sea and table</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 24 }}>
            {features.map((f, i) => (
              <div key={i} className="glass-card" style={{ padding: 28, transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.borderColor = 'rgba(0,180,216,0.45)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,180,216,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ fontSize: '2.4rem', marginBottom: 14 }}>{f.icon}</div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 8, color: 'var(--wave-cyan)' }}>{f.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', lineHeight: 1.75 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '80px 40px', position: 'relative', overflow: 'hidden' }}>
        {/* Subtle ocean image behind */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(https://images.pexels.com/photos/3042117/pexels-photo-3042117.jpeg?auto=compress&w=1600)', backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.08) saturate(2)', zIndex: 0 }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Simple, fast, transparent</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 30, marginTop: 20 }}>
            {[
              { step: '01', title: 'Register', desc: 'Sign up as fisherman or buyer. Buyers get instant access, fishermen need approval.', icon: '📝' },
              { step: '02', title: 'Browse & Bid', desc: 'Explore fresh listings or join live auctions for the best catches.', icon: '🔍' },
              { step: '03', title: 'Order & Pay', desc: 'Pay via UPI, card, net banking or cash on delivery.', icon: '💳' },
              { step: '04', title: 'Track Delivery', desc: 'Real-time tracking. Fresh fish at your doorstep in 1–2 days.', icon: '🚚' },
            ].map((s, i) => (
              <div key={i} style={{ position: 'relative' }}>
                <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '1.8rem', boxShadow: '0 8px 24px rgba(0,180,216,0.3)' }}>{s.icon}</div>
                <div style={{ position: 'absolute', top: -4, right: 'calc(50% - 44px)', fontSize: '3.5rem', fontWeight: 900, color: 'rgba(0,180,216,0.07)', fontFamily: 'Playfair Display,serif', lineHeight: 1 }}>{s.step}</div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 8, color: 'var(--wave-cyan)' }}>{s.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.88rem', lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: '80px 40px', background: '#040d1a' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <h2 className="section-title">What They Say</h2>
          <p className="section-subtitle">Real voices from our coastal community</p>
          <div className="glass-card" style={{ padding: '48px 40px', position: 'relative', minHeight: 220 }}>
            {testimonials[testimonialIdx] && (
              <div key={testimonialIdx} style={{ animation: 'fadeInUp 0.5s ease both' }}>
                <div style={{ fontSize: '3.5rem', marginBottom: 14 }}>{testimonials[testimonialIdx].avatar}</div>
                <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.85, marginBottom: 20, fontStyle: 'italic' }}>
                  "{testimonials[testimonialIdx].text}"
                </p>
                <div style={{ fontWeight: 700, color: 'var(--wave-cyan)' }}>{testimonials[testimonialIdx].name}</div>
                <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', marginTop: 2 }}>{testimonials[testimonialIdx].role}</div>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 28 }}>
              {testimonials.map((_, i) => (
                <button key={i} onClick={() => setTestimonialIdx(i)} style={{ width: i === testimonialIdx ? 24 : 8, height: 8, borderRadius: 4, border: 'none', background: i === testimonialIdx ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.2)', cursor: 'pointer', transition: 'all 0.3s' }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '80px 40px', background: 'linear-gradient(135deg,rgba(0,180,216,0.08),rgba(26,95,158,0.15))', borderTop: '1px solid rgba(0,180,216,0.15)' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>🌊</div>
          <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '2.4rem', marginBottom: 16, color: '#fff' }}>Ready to Dive In?</h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', marginBottom: 40, fontSize: '1.05rem' }}>
            Join thousands of fishermen and buyers on Karnataka's premier fish marketplace.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 36px', boxShadow: '0 8px 24px rgba(0,180,216,0.35)' }}>🚀 Get Started Free</Link>
            <Link to="/marketplace" className="btn-secondary" style={{ fontSize: '1rem', padding: '14px 36px' }}>🐟 Browse Market</Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: 'rgba(4,13,26,0.98)', borderTop: '1px solid rgba(0,180,216,0.12)', padding: '50px 40px 28px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 36, marginBottom: 40 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ fontSize: '1.4rem' }}>🐟</span>
                <span style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.25rem', color: '#fff' }}>Wave<span style={{ color: 'var(--wave-cyan)' }}>Port</span></span>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', lineHeight: 1.7 }}>Karnataka's smart fisheries marketplace.</p>
            </div>
            {[
              { title: 'Platform', links: [{ label: 'Marketplace', to: '/marketplace' }, { label: 'Auctions', to: '/auctions' }, { label: 'Weather', to: '/weather' }, { label: 'Fraud Check', to: '/fraud' }] },
              { title: 'Company', links: [{ label: 'About Us', to: '/about' }, { label: 'Q&A', to: '/qna' }, { label: 'Feedback', to: '/feedback' }, { label: 'IVR Helpline', to: '/ivr' }] },
              { title: 'Join Us', links: [{ label: 'Register', to: '/register' }, { label: 'Login', to: '/login' }, { label: 'Admin', to: '/admin-login' }] },
            ].map((col, i) => (
              <div key={i}>
                <h4 style={{ color: 'var(--wave-cyan)', marginBottom: 14, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{col.title}</h4>
                {col.links.map((lnk, j) => (
                  <Link key={j} to={lnk.to} style={{ display: 'block', color: 'rgba(255,255,255,0.42)', textDecoration: 'none', marginBottom: 9, fontSize: '0.88rem', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.target.style.color = 'var(--wave-cyan)'}
                    onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.42)'}
                  >{lnk.label}</Link>
                ))}
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.82rem' }}>© 2024 WavePort. Made with 🌊 in Karnataka, India.</p>
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.82rem' }}>🐟 Fresh Fish · Fair Prices · Smart Platform</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
