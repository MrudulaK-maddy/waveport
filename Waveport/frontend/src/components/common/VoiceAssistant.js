import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const COMMANDS = { 'marketplace':'/marketplace','market':'/marketplace','meenu kharidi':'/marketplace','auctions':'/auctions','haraaju':'/auctions','weather':'/weather','havaamaana':'/weather','cart':'/cart','home':'/','mukhaputa':'/','about':'/about','feedback':'/feedback' };

const speak = (text, lang='en-IN') => {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; u.rate = 0.88;
  window.speechSynthesis.speak(u);
};

const VoiceAssistant = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [lang, setLang] = useState('en-IN');
  const recRef = useRef(null);

  useEffect(() => () => { window.speechSynthesis?.cancel(); recRef.current?.stop(); }, []);

  const process = (text) => {
    setTranscript(text);
    const lower = text.toLowerCase();
    let dest = null;
    for (const [cmd, path] of Object.entries(COMMANDS)) {
      if (lower.includes(cmd)) { dest = path; break; }
    }
    const msgs = { '/marketplace':'Opening fish marketplace!', '/auctions':'Opening live auctions!', '/weather':'Checking sea weather...', '/cart':'Opening your cart.', '/':'Going to home page.', '/about':'Opening about page.', '/feedback':'Opening feedback page.' };
    const resp = dest ? (msgs[dest] || 'Navigating...') : "Sorry, I didn't understand. Try: marketplace, auctions, weather, cart, home.";
    setResponse(resp);
    speak(resp, lang);
    if (dest) setTimeout(() => { navigate(dest); setIsOpen(false); }, 1800);
  };

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast.error('Voice not supported in this browser'); return; }
    const rec = new SR();
    recRef.current = rec;
    rec.lang = lang; rec.continuous = false; rec.interimResults = true;
    rec.onstart = () => { setListening(true); setTranscript('Listening...'); setResponse(''); };
    rec.onresult = (e) => { const t = e.results[e.results.length-1][0].transcript; setTranscript(t); if (e.results[e.results.length-1].isFinal) process(t); };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  if (!isOpen) return (
    <button onClick={() => { setIsOpen(true); speak("Hello! Welcome to WavePort. How can I help?", lang); setResponse("Hello! Say: marketplace, auctions, weather, or home."); }}
      title="Voice Assistant"
      style={{ position:'fixed', bottom:28, right:28, width:56, height:56, borderRadius:'50%', background:'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))', border:'none', cursor:'pointer', fontSize:'1.4rem', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 20px rgba(0,200,232,0.4)', zIndex:999, animation:'float 3s ease-in-out infinite' }}>
      🎙️
    </button>
  );

  return (
    <div style={{ position:'fixed', bottom:24, right:24, width:300, background:'rgba(4,11,24,0.97)', border:'1px solid rgba(0,200,232,0.3)', borderRadius:22, padding:22, backdropFilter:'blur(20px)', boxShadow:'0 20px 60px rgba(0,0,0,0.45)', zIndex:999, fontFamily:'Plus Jakarta Sans,sans-serif' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:9 }}>
          <div style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))', display:'flex', alignItems:'center', justifyContent:'center' }}>🎙️</div>
          <div>
            <div style={{ fontWeight:700, fontSize:'0.9rem' }}>Voice Assistant</div>
            <div style={{ fontSize:'0.65rem', color:'rgba(255,255,255,0.4)' }}>WavePort AI</div>
          </div>
        </div>
        <button onClick={() => { setIsOpen(false); recRef.current?.stop(); window.speechSynthesis?.cancel(); }} style={{ background:'none', border:'none', color:'rgba(255,255,255,0.4)', cursor:'pointer', fontSize:'1.1rem' }}>✕</button>
      </div>

      {/* Language */}
      <div style={{ display:'flex', gap:5, marginBottom:16 }}>
        {[['en-IN','EN'],['kn-IN','ಕನ್ನಡ'],['hi-IN','हिंदी']].map(([c,l]) => (
          <button key={c} onClick={() => setLang(c)} style={{ flex:1, padding:'5px', borderRadius:50, border:`1px solid ${lang===c?'var(--wave-cyan)':'rgba(255,255,255,0.15)'}`, background:lang===c?'rgba(0,200,232,0.18)':'transparent', color:lang===c?'var(--wave-cyan)':'rgba(255,255,255,0.45)', cursor:'pointer', fontSize:'0.72rem', fontFamily:'Plus Jakarta Sans,sans-serif' }}>{l}</button>
        ))}
      </div>

      {/* Mic button */}
      <div style={{ textAlign:'center', marginBottom:16 }}>
        <button onClick={listening ? () => recRef.current?.stop() : startListening}
          style={{ width:72, height:72, borderRadius:'50%', background:listening?'linear-gradient(135deg,#ff5757,#cc2222)':'linear-gradient(135deg,var(--wave-cyan),var(--ocean-blue))', border:'none', cursor:'pointer', fontSize:'1.8rem', boxShadow:listening?'0 0 30px rgba(255,87,87,0.5)':'0 0 30px rgba(0,200,232,0.4)', transition:'all 0.3s' }}>
          {listening ? '⏹️' : '🎤'}
        </button>
        <p style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.75rem', marginTop:8 }}>{listening ? 'Listening... tap to stop' : 'Tap to speak'}</p>
      </div>

      {transcript && transcript !== 'Listening...' && (
        <div style={{ background:'rgba(0,200,232,0.08)', border:'1px solid rgba(0,200,232,0.2)', borderRadius:10, padding:'10px 12px', marginBottom:10, fontSize:'0.82rem', color:'rgba(255,255,255,0.8)', fontStyle:'italic' }}>"{transcript}"</div>
      )}
      {response && (
        <div style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:10, padding:'10px 12px', marginBottom:14, fontSize:'0.82rem', color:'rgba(255,255,255,0.8)', lineHeight:1.6 }}>🤖 {response}</div>
      )}

      <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
        {['Marketplace','Auctions','Weather','Cart','Home'].map(cmd => (
          <button key={cmd} onClick={() => process(cmd)} style={{ padding:'4px 10px', borderRadius:50, background:'rgba(0,200,232,0.1)', border:'1px solid rgba(0,200,232,0.25)', color:'var(--wave-cyan)', cursor:'pointer', fontSize:'0.72rem', fontFamily:'Plus Jakarta Sans,sans-serif' }}>{cmd}</button>
        ))}
      </div>
    </div>
  );
};

export default VoiceAssistant;
