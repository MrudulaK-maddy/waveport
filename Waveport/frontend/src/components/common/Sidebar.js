import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

// Reusable responsive sidebar — used in all 3 dashboards
const Sidebar = ({ links, userInfo }) => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);

  useEffect(() => {
    const onResize = () => { setIsMobile(window.innerWidth <= 1024); if (window.innerWidth > 1024) setOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Close on route change
  useEffect(() => { setOpen(false); }, [location.pathname]);

  return (
    <>
      {/* Mobile toggle button */}
      {isMobile && (
        <button onClick={() => setOpen(!open)} style={{
          position:'fixed', bottom:24, right:24, zIndex:2001,
          width:52, height:52, borderRadius:'50%', border:'none',
          background:'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))',
          color:'#fff', fontSize:'1.3rem', cursor:'pointer',
          boxShadow:'0 6px 24px rgba(0,200,232,0.45)',
          display:'flex', alignItems:'center', justifyContent:'center',
          transition:'all 0.3s',
        }}>
          {open ? '✕' : '☰'}
        </button>
      )}

      {/* Overlay */}
      {isMobile && open && (
        <div onClick={() => setOpen(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', zIndex:1999 }} />
      )}

      {/* Sidebar */}
      <aside className="sidebar" style={{
        transform: isMobile ? (open ? 'translateX(0)' : 'translateX(-100%)') : 'translateX(0)',
        width: '252px',
      }}>
        {/* User badge */}
        {userInfo && (
          <div style={{ display:'flex', alignItems:'center', gap:11, marginBottom:24, paddingBottom:18, borderBottom:'1px solid rgba(0,200,232,0.1)' }}>
            <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem', flexShrink:0 }}>
              {userInfo.icon}
            </div>
            <div style={{ minWidth:0 }}>
              <div style={{ fontWeight:700, fontSize:'0.9rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{userInfo.name}</div>
              <div style={{ fontSize:'0.72rem', color:'var(--wave-cyan)', textTransform:'capitalize' }}>{userInfo.role}</div>
            </div>
          </div>
        )}

        <div style={{ fontSize:'0.68rem', textTransform:'uppercase', letterSpacing:'0.1em', color:'rgba(255,255,255,0.3)', marginBottom:10, padding:'0 4px' }}>
          Navigation
        </div>
        <ul className="sidebar-nav">
          {links.map((link, i) => (
            <li key={i}>
              <Link to={link.to} className={
                link.exact ? (location.pathname === link.to ? 'active' : '') :
                (location.pathname === link.to || location.pathname.startsWith(link.to + '/') ? 'active' : '')
              }>
                <span style={{ fontSize:'1.05rem', flexShrink:0 }}>{link.icon}</span>
                <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
};

export default Sidebar;
