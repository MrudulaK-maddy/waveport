import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const LANG_LABELS = { en:'EN', kn:'ಕನ್ನಡ', hi:'हिंदी' };

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lang, setLang] = useState(localStorage.getItem('waveport_lang') || 'en');
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 768) setMenuOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };
  const changeLang = (l) => { setLang(l); localStorage.setItem('waveport_lang', l); setLangOpen(false); };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'fisherman') return '/fisherman';
    return '/buyer';
  };

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navLinks = [
    { to:'/', label:'Home' },
    { to:'/marketplace', label:'Market' },
    { to:'/auctions', label:'Auctions' },
    ...(user?.role === 'fisherman' ? [{ to:'/weather', label:'Weather' }] : []),
    { to:'/about', label:'About' },
    { to:'/feedback', label:'Feedback' },
  ];

  return (
    <>
      <nav className="navbar" style={{
        boxShadow: scrolled ? '0 4px 28px rgba(0,0,0,0.45)' : 'none',
        background: scrolled ? 'rgba(4,11,24,0.97)' : 'rgba(4,11,24,0.88)',
      }}>
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <div className="navbar-logo">🐟</div>
          <div>
            <span className="navbar-name">Wave<span>Port</span></span>
            <div className="sub-tag" style={{ fontSize:'0.5rem', letterSpacing:'0.18em', color:'rgba(0,200,232,0.52)', textTransform:'uppercase', lineHeight:1, fontFamily:'Plus Jakarta Sans,sans-serif' }}>
              Smart Fisheries
            </div>
          </div>
        </Link>

        {/* Desktop links */}
        <ul className="navbar-links">
          {navLinks.map(link => (
            <li key={link.to}>
              <Link to={link.to} className={isActive(link.to) ? 'active' : ''}>
                {link.label}
              </Link>
            </li>
          ))}

          {/* Language */}
          <li style={{ position:'relative' }}>
            <button onClick={() => setLangOpen(!langOpen)} style={{
              background:'rgba(0,200,232,0.09)', border:'1px solid rgba(0,200,232,0.22)',
              borderRadius:50, padding:'6px 12px', color:'var(--wave-cyan)',
              cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif', fontSize:'0.78rem', fontWeight:600
            }}>
              {LANG_LABELS[lang]} ▾
            </button>
            {langOpen && (
              <div style={{ position:'absolute', top:'110%', right:0, minWidth:120, background:'rgba(4,11,24,0.98)', border:'1px solid rgba(0,200,232,0.28)', borderRadius:12, overflow:'hidden', backdropFilter:'blur(20px)', zIndex:1001 }}>
                {Object.entries(LANG_LABELS).map(([code, label]) => (
                  <button key={code} onClick={() => changeLang(code)} style={{
                    display:'block', width:'100%', padding:'10px 16px',
                    background: code === lang ? 'rgba(0,200,232,0.14)' : 'none',
                    border:'none', color: code === lang ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.65)',
                    cursor:'pointer', textAlign:'left', fontFamily:'Plus Jakarta Sans,sans-serif', fontSize:'0.85rem'
                  }}>{label}</button>
                ))}
              </div>
            )}
          </li>

          {user ? (
            <>
              {user.role === 'buyer' && (
                <li>
                  <Link to="/cart" style={{ position:'relative', display:'inline-flex', alignItems:'center', padding:'7px 12px', color:'rgba(255,255,255,0.7)', borderRadius:50 }}>
                    🛒
                    {cartCount > 0 && (
                      <span style={{ position:'absolute', top:2, right:2, background:'var(--coral-red)', color:'#fff', borderRadius:'50%', width:15, height:15, fontSize:'0.6rem', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>{cartCount}</span>
                    )}
                  </Link>
                </li>
              )}
              <li>
                <Link to={getDashboardLink()} style={{ display:'inline-flex', alignItems:'center', gap:6, background:'rgba(0,200,232,0.11)', border:'1px solid rgba(0,200,232,0.24)', borderRadius:50, padding:'7px 14px', color:'var(--wave-cyan)', fontSize:'0.84rem', fontWeight:600 }}>
                  {user.role === 'admin' ? '⚙️' : user.role === 'fisherman' ? '🎣' : '🛒'}
                  <span style={{ maxWidth:80, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name?.split(' ')[0]}</span>
                </Link>
              </li>
              <li><button onClick={handleLogout} className="btn-secondary" style={{ fontSize:'0.8rem', padding:'7px 14px' }}>Logout</button></li>
            </>
          ) : (
            <>
              <li><Link to="/login" className="btn-secondary" style={{ fontSize:'0.82rem', padding:'7px 14px' }}>Login</Link></li>
              <li><Link to="/register" className="btn-primary" style={{ fontSize:'0.82rem', padding:'7px 14px' }}>Register</Link></li>
            </>
          )}
        </ul>

        {/* Mobile hamburger */}
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          <span style={{ transform: menuOpen ? 'rotate(45deg) translate(5px,5px)' : 'none', transition:'all 0.3s' }}/>
          <span style={{ opacity: menuOpen ? 0 : 1, transition:'all 0.3s' }}/>
          <span style={{ transform: menuOpen ? 'rotate(-45deg) translate(5px,-5px)' : 'none', transition:'all 0.3s' }}/>
        </button>
      </nav>

      {/* Click outside closes lang dropdown */}
      {langOpen && <div style={{ position:'fixed', inset:0, zIndex:1000 }} onClick={() => setLangOpen(false)} />}

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div style={{
          position:'fixed', top:0, left:0, right:0, bottom:0,
          background:'rgba(4,11,24,0.98)', backdropFilter:'blur(20px)',
          zIndex:999, display:'flex', flexDirection:'column',
          padding:'80px 28px 40px', overflowY:'auto',
        }}>
          {/* Close button */}
          <button onClick={() => setMenuOpen(false)} style={{ position:'absolute', top:18, right:18, background:'none', border:'none', color:'rgba(255,255,255,0.5)', fontSize:'1.6rem', cursor:'pointer' }}>✕</button>

          {/* User info if logged in */}
          {user && (
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:28, paddingBottom:20, borderBottom:'1px solid rgba(0,200,232,0.12)' }}>
              <div style={{ width:44, height:44, borderRadius:'50%', background:'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem' }}>
                {user.role === 'fisherman' ? '🎣' : user.role === 'admin' ? '⚙️' : '🛒'}
              </div>
              <div>
                <div style={{ fontWeight:700, fontSize:'1rem' }}>{user.name}</div>
                <div style={{ color:'var(--wave-cyan)', fontSize:'0.8rem', textTransform:'capitalize' }}>{user.role}</div>
              </div>
            </div>
          )}

          {/* Nav links */}
          <div style={{ display:'flex', flexDirection:'column', gap:4, marginBottom:24 }}>
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                style={{ padding:'14px 16px', borderRadius:13, color: isActive(link.to) ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.75)', background: isActive(link.to) ? 'rgba(0,200,232,0.1)' : 'transparent', fontSize:'1.05rem', fontWeight:500, transition:'all 0.2s' }}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth actions */}
          <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:'auto' }}>
            {/* Language */}
            <div style={{ display:'flex', gap:8, justifyContent:'center', marginBottom:8 }}>
              {Object.entries(LANG_LABELS).map(([code, label]) => (
                <button key={code} onClick={() => changeLang(code)}
                  style={{ padding:'6px 14px', borderRadius:50, border:`1px solid ${code === lang ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.18)'}`, background: code === lang ? 'rgba(0,200,232,0.18)' : 'transparent', color: code === lang ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.45)', cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif', fontSize:'0.82rem' }}>
                  {label}
                </button>
              ))}
            </div>

            {user ? (
              <>
                <Link to={getDashboardLink()} className="btn-primary" style={{ textAlign:'center', justifyContent:'center', padding:'13px' }} onClick={() => setMenuOpen(false)}>
                  Dashboard
                </Link>
                {user.role === 'buyer' && (
                  <Link to="/cart" className="btn-secondary" style={{ textAlign:'center', justifyContent:'center', padding:'12px' }} onClick={() => setMenuOpen(false)}>
                    🛒 Cart {cartCount > 0 && `(${cartCount})`}
                  </Link>
                )}
                <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="btn-danger" style={{ padding:'12px' }}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary" style={{ textAlign:'center', justifyContent:'center', padding:'13px' }} onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="btn-primary" style={{ textAlign:'center', justifyContent:'center', padding:'13px' }} onClick={() => setMenuOpen(false)}>Register Free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
