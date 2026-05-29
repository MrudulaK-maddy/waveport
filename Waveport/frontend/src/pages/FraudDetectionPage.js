import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';

const RiskMeter = ({ score }) => {
  const c = score >= 60 ? '#ff5757' : score >= 30 ? '#ffc86b' : '#00e5a0';
  return (
    <div style={{ marginBottom:18 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
        <span style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.5)' }}>Risk Score</span>
        <span style={{ fontWeight:700, color:c }}>{score}/100</span>
      </div>
      <div style={{ height:8, background:'rgba(255,255,255,0.08)', borderRadius:4, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${score}%`, background:`linear-gradient(90deg,#00e5a0,${c})`, borderRadius:4, transition:'width 0.8s ease' }} />
      </div>
    </div>
  );
};

export default function FraudDetectionPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('url');
  const [urlInput, setUrlInput] = useState('');
  const [msgInput, setMsgInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tips, setTips] = useState(null);

  useEffect(() => {
    axios.get('/api/fraud/tips').then(r => { if (r.data.success) setTips(r.data); }).catch(() => setTips({
      tips:[{title:'OTP Safety',desc:'Government schemes NEVER ask for OTP.',icon:'🔒'},{title:'Official Portals',desc:'Apply only at pmmsy.dof.gov.in or fisheries.kar.nic.in',icon:'🌐'},{title:'No Advance',desc:'Real subsidies never need advance payment.',icon:'💰'},{title:'Verify Alerts',desc:'Trust only IMD (imd.gov.in) or INCOIS.',icon:'🌤️'},{title:'Report',desc:'Cyber Crime Helpline: 1930',icon:'🚨'},{title:'GPS',desc:'Never share location with unknown apps.',icon:'📍'}],
      emergencyContacts:[{name:'Cyber Crime',number:'1930'},{name:'Karnataka Fisheries',number:'080-22032440'},{name:'Coast Guard',number:'1554'},{name:'INCOIS',number:'040-23895011'}]
    }));
  }, []);

  const check = async () => {
    if (!user) { toast.error('Login to use fraud detection'); return; }
    const input = tab === 'url' ? urlInput : msgInput;
    if (!input.trim()) { toast.error('Enter text to check'); return; }
    setLoading(true); setResult(null);
    try {
      const endpoint = tab === 'url' ? '/api/fraud/check-url' : '/api/fraud/check-message';
      const body = tab === 'url' ? { url:input } : { message:input };
      const { data } = await axios.post(endpoint, body);
      if (data.success) setResult(data.result);
    } catch {
      const isSusp = /\.tk|\.ml|\.ga|subsidy.*free|otp|bank.*detail/i.test(input);
      setResult({ isSuspicious:isSusp, riskLevel:isSusp?'high':'low', riskScore:isSusp?78:8, flags:isSusp?['Suspicious pattern detected']:['No major threats found'], recommendation:isSusp?'BLOCK — Do not proceed. Report to 1930.':'Appears safe.' });
    } finally { setLoading(false); }
  };

  const examples = {
    url:[{label:'Fake Subsidy',val:'freesubsidy.tk/fisherman-scheme-2024'},{label:'Fake Govt Portal',val:'fishermanhelp.xyz/pm-scheme/apply'}],
    message:[{label:'OTP Fraud',val:'Congratulations! PM Fisheries Scheme selected. Share your OTP to receive ₹50,000 subsidy.'},{label:'Fake Alert',val:'Urgent cyclone warning! Register on fishermansafety.tk for emergency funds.'}]
  };

  const riskColor = result?.riskLevel === 'high' ? '#ff5757' : result?.riskLevel === 'medium' ? '#ffc86b' : '#00e5a0';

  return (
    <div style={{ background:'var(--dark-depth)', minHeight:'100vh' }}>
      <Navbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'86px 20px 60px' }}>
        <div style={{ textAlign:'center', marginBottom:44 }}>
          <div style={{ fontSize:'3.5rem', marginBottom:12, display:'inline-block', animation:'float 3s ease-in-out infinite' }}>🛡️</div>
          <h1 className="section-title">Fraud Detection</h1>
          <p className="section-subtitle">AI-powered protection against fisheries scams and fake subsidy links</p>
        </div>

        {/* Warning banner */}
        <div style={{ background:'rgba(255,87,87,0.1)', border:'1px solid rgba(255,87,87,0.3)', borderRadius:14, padding:'14px 20px', marginBottom:28, display:'flex', gap:14, alignItems:'center', flexWrap:'wrap' }}>
          <span style={{ fontSize:'1.8rem' }}>⚠️</span>
          <div>
            <div style={{ fontWeight:700, color:'var(--coral-red)', marginBottom:3 }}>Scam Alert — Karnataka Fishermen</div>
            <div style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.88rem', lineHeight:1.7 }}>
              Fraudsters are targeting fishermen with fake PM/PMMSY subsidy WhatsApp links. Never share OTP or bank details.
              <strong style={{ color:'var(--coral-red)' }}> Report: 1930</strong>
            </div>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24 }}>
          <div>
            {/* Tabs */}
            <div style={{ display:'flex', background:'rgba(255,255,255,0.05)', borderRadius:50, padding:4, marginBottom:20, border:'1px solid rgba(0,200,232,0.15)' }}>
              {[{id:'url',label:'🔗 Check URL'},{id:'message',label:'💬 Check Message'}].map(t => (
                <button key={t.id} onClick={() => { setTab(t.id); setResult(null); }} style={{ flex:1, padding:'10px', borderRadius:50, border:'none', background:tab===t.id?'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))':'transparent', color:tab===t.id?'#fff':'rgba(255,255,255,0.5)', fontFamily:'Plus Jakarta Sans,sans-serif', fontWeight:600, cursor:'pointer', fontSize:'0.88rem', transition:'all 0.3s' }}>{t.label}</button>
              ))}
            </div>

            <div className="glass-card" style={{ padding:26, marginBottom:20 }}>
              <h3 style={{ color:'var(--wave-cyan)', marginBottom:14, fontSize:'1rem' }}>{tab==='url'?'Paste suspicious link':'Paste suspicious message text'}</h3>
              {tab==='url' ? (
                <input value={urlInput} onChange={e=>setUrlInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&check()} placeholder="https://example.com/fisherman-scheme" className="form-input" style={{ fontFamily:'JetBrains Mono,monospace', marginBottom:14 }} />
              ) : (
                <textarea value={msgInput} onChange={e=>setMsgInput(e.target.value)} placeholder="Paste the suspicious WhatsApp/SMS message..." className="form-input" rows={4} style={{ marginBottom:14 }} />
              )}
              <button onClick={check} className="btn-primary" style={{ width:'100%', justifyContent:'center', padding:'13px' }} disabled={loading}>
                {loading ? '🔍 Analyzing...' : '🛡️ Check Safety'}
              </button>
              <div style={{ marginTop:16 }}>
                <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.35)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.06em' }}>Try example:</div>
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  {examples[tab].map((ex,i) => (
                    <div key={i} onClick={() => tab==='url'?setUrlInput(ex.val):setMsgInput(ex.val)} style={{ padding:'8px 12px', background:'rgba(255,87,87,0.06)', border:'1px solid rgba(255,87,87,0.18)', borderRadius:10, cursor:'pointer', fontSize:'0.8rem', color:'rgba(255,180,180,0.8)', lineHeight:1.5 }}>
                      <span style={{ color:'rgba(255,255,255,0.35)', fontSize:'0.7rem' }}>{ex.label}: </span>{ex.val}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {result && (
              <div className="glass-card" style={{ padding:26, border:`1px solid ${riskColor}40`, background:`${riskColor}08` }}>
                <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:18 }}>
                  <span style={{ fontSize:'2.5rem' }}>{result.riskLevel==='high'?'🚨':result.riskLevel==='medium'?'⚠️':'✅'}</span>
                  <div>
                    <h3 style={{ color:riskColor, fontSize:'1.1rem' }}>{result.riskLevel==='high'?'HIGH RISK — FRAUD DETECTED':result.riskLevel==='medium'?'SUSPICIOUS — USE CAUTION':'LOW RISK — Appears Safe'}</h3>
                  </div>
                </div>
                <RiskMeter score={result.riskScore} />
                {result.flags?.length > 0 && (
                  <div style={{ marginBottom:16 }}>
                    <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.4)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.06em' }}>Issues Found</div>
                    {result.flags.map((f,i) => (
                      <div key={i} style={{ display:'flex', gap:10, padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                        <span style={{ color:riskColor, flexShrink:0 }}>●</span>
                        <span style={{ fontSize:'0.87rem', color:'rgba(255,255,255,0.75)', lineHeight:1.6 }}>{f}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ background:'rgba(0,0,0,0.2)', borderRadius:12, padding:'14px 16px' }}>
                  <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.4)', marginBottom:5, textTransform:'uppercase' }}>Recommendation</div>
                  <div style={{ fontWeight:600, color:riskColor, fontSize:'0.93rem', lineHeight:1.6 }}>{result.recommendation}</div>
                </div>
                {result.riskLevel==='high' && (
                  <a href="tel:1930" style={{ display:'block', marginTop:14, textAlign:'center', background:'rgba(255,87,87,0.18)', border:'1px solid rgba(255,87,87,0.38)', borderRadius:12, padding:'12px', color:'var(--coral-red)', textDecoration:'none', fontWeight:700, fontSize:'0.92rem' }}>
                    📞 Report to Cyber Crime: 1930
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Tips sidebar */}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="glass-card" style={{ padding:20, border:'1px solid rgba(255,87,87,0.22)' }}>
              <h3 style={{ color:'var(--coral-red)', marginBottom:14, fontSize:'0.95rem' }}>🆘 Emergency Numbers</h3>
              {tips?.emergencyContacts?.map((c,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 0', borderBottom:i<tips.emergencyContacts.length-1?'1px solid rgba(255,255,255,0.05)':'none' }}>
                  <span style={{ fontSize:'0.83rem', color:'rgba(255,255,255,0.6)' }}>{c.name}</span>
                  <a href={`tel:${c.number}`} style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:700, color:'var(--wave-cyan)', textDecoration:'none', fontSize:'0.88rem' }}>{c.number}</a>
                </div>
              ))}
            </div>
            <div className="glass-card" style={{ padding:20 }}>
              <h3 style={{ color:'var(--wave-cyan)', marginBottom:14, fontSize:'0.95rem' }}>🛡️ Safety Tips</h3>
              {tips?.tips?.map((tip,i) => (
                <div key={i} style={{ display:'flex', gap:11, padding:'11px 0', borderBottom:i<tips.tips.length-1?'1px solid rgba(255,255,255,0.05)':'none' }}>
                  <span style={{ fontSize:'1.3rem', flexShrink:0 }}>{tip.icon}</span>
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.88rem', marginBottom:3, color:'var(--wave-cyan)' }}>{tip.title}</div>
                    <div style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.55)', lineHeight:1.6 }}>{tip.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
