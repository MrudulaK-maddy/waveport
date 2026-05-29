import React, { useState, useRef, useEffect } from 'react';
import Navbar from '../components/common/Navbar';

// ============================================================
// WavePort IVR Simulator — Keypad Mobile for non-smartphone users
// Press keys to interact with fisheries helpline
// ============================================================

const IVR_MENU = {
  root: {
    message: 'ನಮಸ್ಕಾರ! Welcome to WavePort Fisheries Helpline. ಕನ್ನಡದಲ್ಲಿ ಸೇವೆಗಾಗಿ 1 ಒತ್ತಿರಿ. For English press 2. Hindi ke liye 3 dabaye.',
    options: {
      '1': 'kannada',
      '2': 'english',
      '3': 'hindi',
      '0': 'root',
    }
  },
  english: {
    message: 'WavePort English Menu. Press 1 for Fish Prices. Press 2 for Weather Alert. Press 3 for Order Status. Press 4 for Report Fraud. Press 5 for Emergency Coast Guard. Press 0 to go back.',
    options: {
      '1': 'fish_prices',
      '2': 'weather_alert',
      '3': 'order_status',
      '4': 'report_fraud',
      '5': 'coast_guard',
      '0': 'root',
      '*': 'root',
    }
  },
  kannada: {
    message: 'ವೇವ್‌ಪೋರ್ಟ್ ಕನ್ನಡ ಮೆನು. 1 - ಮೀನಿನ ಬೆಲೆ. 2 - ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ. 3 - ಆರ್ಡರ್ ಸ್ಥಿತಿ. 4 - ವಂಚನೆ ವರದಿ. 5 - ಕೋಸ್ಟ್ ಗಾರ್ಡ್. 0 - ಹಿಂದೆ ಹೋಗಿ.',
    options: {
      '1': 'fish_prices',
      '2': 'weather_alert',
      '3': 'order_status',
      '4': 'report_fraud',
      '5': 'coast_guard',
      '0': 'root',
    }
  },
  hindi: {
    message: 'वेवपोर्ट हिंदी मेनू। 1 - मछली की कीमत। 2 - मौसम अलर्ट। 3 - ऑर्डर स्थिति। 4 - धोखाधड़ी रिपोर्ट। 5 - कोस्ट गार्ड। 0 - वापस जाएं।',
    options: {
      '1': 'fish_prices',
      '2': 'weather_alert',
      '3': 'order_status',
      '4': 'report_fraud',
      '5': 'coast_guard',
      '0': 'root',
    }
  },
  fish_prices: {
    message: 'Today\'s fish prices from Udupi market: Rohu ₹180/kg. Pomfret ₹450/kg. Tiger Prawns ₹520/kg. Mackerel ₹160/kg. Kingfish ₹380/kg. Press 1 to hear again. Press 0 to go back to main menu.',
    options: { '1': 'fish_prices', '0': 'english', '*': 'root' }
  },
  weather_alert: {
    message: 'Current sea weather for Karnataka coast: Wind speed 18 km/h, Wave height 1.4 meters. Conditions are SAFE for fishing today. No storm warnings. Next update in 3 hours. Press 1 to subscribe to SMS alerts. Press 0 to go back.',
    options: { '1': 'sms_subscribe', '0': 'english', '*': 'root' }
  },
  sms_subscribe: {
    message: 'You have been subscribed to WavePort weather SMS alerts. You will receive alerts when sea conditions become dangerous. Message: WP-WEATHER. Press 0 to go back to main menu.',
    options: { '0': 'root', '*': 'root' }
  },
  order_status: {
    message: 'To check your order status, please enter your 8-character tracking ID followed by hash (#). Example: WPA3F2K9#. Your order details will be read out. Press 0 to go back.',
    options: { '0': 'english', '*': 'root' }
  },
  report_fraud: {
    message: 'Fraud Reporting Service. If you have received a fake subsidy link or suspicious message, press 1 to report it. For OTP fraud, press 2. For fake weather alert, press 3. Cyber Crime Helpline: 1930. Press 0 to go back.',
    options: {
      '1': 'fraud_subsidy',
      '2': 'fraud_otp',
      '3': 'fraud_weather',
      '0': 'english',
      '*': 'root'
    }
  },
  fraud_subsidy: {
    message: 'Fake Subsidy Fraud Reported. Remember: Government subsidies are NEVER given through WhatsApp links. Never pay advance money for subsidies. For immediate help call Cyber Crime Helpline 1930. Your report has been noted. Press 0 for main menu.',
    options: { '0': 'root' }
  },
  fraud_otp: {
    message: 'OTP Fraud Alert. IMPORTANT: Never share your OTP with anyone claiming to give subsidy or bank benefits. No government scheme asks for OTP over phone. If you shared OTP, immediately call your bank and 1930. Press 0 for main menu.',
    options: { '0': 'root' }
  },
  fraud_weather: {
    message: 'Fake Weather Alert Reported. Only trust weather warnings from IMD at imd.gov.in or INCOIS at incois.gov.in. WavePort sends official alerts only — never through unknown WhatsApp links. Press 0 for main menu.',
    options: { '0': 'root' }
  },
  coast_guard: {
    message: 'EMERGENCY SERVICES. Indian Coast Guard Emergency: 1554. National Distress Signal: 112. Karnataka Fisheries Dept: 080-22032440. INCOIS Weather Helpline: 040-23895011. WavePort Support: 1800-WAVE-PORT. Press 0 to go back.',
    options: { '0': 'english', '*': 'root' }
  }
};

const speak = (text) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-IN';
    utter.rate = 0.85;
    utter.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const indiaVoice = voices.find(v => v.lang.includes('IN') || v.lang.includes('en-IN'));
    if (indiaVoice) utter.voice = indiaVoice;
    window.speechSynthesis.speak(utter);
  }
};

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['*', '0', '#'],
];

const KEY_LABELS = {
  '1': 'ಮೆನು / Menu',
  '2': 'ABC',
  '3': 'DEF',
  '4': 'GHI',
  '5': 'JKL',
  '6': 'MNO',
  '7': 'PQRS',
  '8': 'TUV',
  '9': 'WXYZ',
  '*': 'Home',
  '0': 'Back',
  '#': 'Send',
};

export default function IVRPage() {
  const [currentMenu, setCurrentMenu] = useState('root');
  const [dialed, setDialed] = useState('');
  const [callLog, setCallLog] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callActive, setCallActive] = useState(false);
  const [callTime, setCallTime] = useState(0);
  const [inputBuffer, setInputBuffer] = useState('');
  const timerRef = useRef(null);
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [callLog]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const startCall = () => {
    setCallActive(true);
    setCallTime(0);
    setCallLog([]);
    setCurrentMenu('root');
    setDialed('');
    setInputBuffer('');
    timerRef.current = setInterval(() => setCallTime(t => t + 1), 1000);
    const menu = IVR_MENU['root'];
    const msg = { from: 'ivr', text: menu.message, time: new Date().toLocaleTimeString() };
    setCallLog([msg]);
    setTimeout(() => { setIsSpeaking(true); speak(menu.message); setTimeout(() => setIsSpeaking(false), 4000); }, 500);
  };

  const endCall = () => {
    setCallActive(false);
    clearInterval(timerRef.current);
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setCallLog(prev => [...prev, { from: 'system', text: `Call ended — Duration: ${formatTime(callTime)}`, time: new Date().toLocaleTimeString() }]);
  };

  const handleKey = (key) => {
    if (!callActive) return;

    // Add to dialed display
    setDialed(prev => prev + key);

    // Log the key press
    setCallLog(prev => [...prev, { from: 'user', text: `Pressed: ${key}`, time: new Date().toLocaleTimeString() }]);

    // Special keys
    if (key === '#') {
      // Send/confirm action
      const buffer = inputBuffer;
      setInputBuffer('');
      if (buffer.length > 0) {
        setCallLog(prev => [...prev, { from: 'ivr', text: `Received input: ${buffer}. Processing your request...`, time: new Date().toLocaleTimeString() }]);
        speak(`Received input ${buffer}. Processing your request.`);
      }
      return;
    }

    if (key === '*') {
      // Go to root
      setCurrentMenu('root');
      const menu = IVR_MENU['root'];
      setCallLog(prev => [...prev, { from: 'ivr', text: menu.message, time: new Date().toLocaleTimeString() }]);
      setIsSpeaking(true);
      speak(menu.message);
      setTimeout(() => setIsSpeaking(false), 3000);
      return;
    }

    // Navigate menu
    const current = IVR_MENU[currentMenu];
    if (current?.options?.[key]) {
      const nextMenu = current.options[key];
      setCurrentMenu(nextMenu);
      const next = IVR_MENU[nextMenu];
      if (next) {
        setCallLog(prev => [...prev, { from: 'ivr', text: next.message, time: new Date().toLocaleTimeString() }]);
        setIsSpeaking(true);
        speak(next.message);
        setTimeout(() => setIsSpeaking(false), 5000);
      }
    } else {
      // Number not in menu — add to input buffer (for tracking ID etc.)
      setInputBuffer(prev => prev + key);
    }
  };

  const current = IVR_MENU[currentMenu];

  return (
    <div style={{ background: 'var(--dark-depth)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '90px 24px 60px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 className="section-title" style={{ fontSize: '2.5rem' }}>📞 IVR Helpline Simulator</h1>
          <p className="section-subtitle">For non-smartphone users — interact with WavePort using keypad</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' }}>

          {/* Left: Menu tree + call log */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Current menu state */}
            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ color: 'var(--wave-cyan)', fontSize: '1rem' }}>📋 Current Menu</h3>
                {callActive && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00c864', boxShadow: '0 0 8px #00c864', animation: 'pulse-glow 1.5s infinite' }} />
                    <span style={{ fontFamily: 'monospace', color: '#00c864', fontSize: '0.85rem' }}>{formatTime(callTime)}</span>
                  </div>
                )}
              </div>

              {callActive && current ? (
                <div>
                  <div style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.2)', borderRadius: 12, padding: 16, marginBottom: 16, fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.7, position: 'relative' }}>
                    {isSpeaking && (
                      <div style={{ position: 'absolute', top: 10, right: 12, display: 'flex', gap: 3 }}>
                        {[1,2,3,4].map(i => (
                          <div key={i} style={{ width: 3, background: 'var(--wave-cyan)', borderRadius: 2, animation: `soundwave 0.5s ease-in-out infinite`, animationDelay: `${i*0.1}s`, height: `${8 + Math.random()*12}px` }} />
                        ))}
                      </div>
                    )}
                    🤖 {current.message}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Available options:</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {current.options && Object.entries(current.options).map(([k, v]) => (
                      <span key={k} style={{ background: 'rgba(0,180,216,0.1)', border: '1px solid rgba(0,180,216,0.25)', borderRadius: 8, padding: '4px 12px', fontSize: '0.8rem', color: 'var(--wave-cyan)' }}>
                        [{k}] {v.replace(/_/g,' ')}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: 30, color: 'rgba(255,255,255,0.3)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: 12 }}>📞</div>
                  <div>Press the green call button on the phone to start</div>
                </div>
              )}
            </div>

            {/* Call log */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 16, fontSize: '1rem' }}>📜 Call Log</h3>
              <div ref={logRef} style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {callLog.length === 0 && (
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem', textAlign: 'center', padding: 20 }}>No call started yet</div>
                )}
                {callLog.map((log, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', minWidth: 55, marginTop: 2 }}>{log.time}</span>
                    <div style={{
                      flex: 1, padding: '8px 12px', borderRadius: 10, fontSize: '0.83rem', lineHeight: 1.5,
                      background: log.from === 'ivr' ? 'rgba(0,180,216,0.1)' : log.from === 'user' ? 'rgba(0,200,100,0.1)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${log.from === 'ivr' ? 'rgba(0,180,216,0.2)' : log.from === 'user' ? 'rgba(0,200,100,0.2)' : 'rgba(255,255,255,0.08)'}`,
                      color: log.from === 'ivr' ? 'rgba(255,255,255,0.85)' : log.from === 'user' ? '#00c864' : 'rgba(255,255,255,0.45)'
                    }}>
                      {log.from === 'ivr' ? '🤖 ' : log.from === 'user' ? '👤 ' : 'ℹ️ '}{log.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Menu map */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ color: 'var(--wave-cyan)', marginBottom: 16, fontSize: '1rem' }}>🗺️ IVR Menu Map</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { key: '1', label: 'Fish Prices', desc: 'Daily market rates' },
                  { key: '2', label: 'Weather Alert', desc: 'Sea conditions & safety' },
                  { key: '3', label: 'Order Status', desc: 'Track your order' },
                  { key: '4', label: 'Report Fraud', desc: 'Fake links & scams' },
                  { key: '5', label: 'Emergency', desc: 'Coast Guard & help' },
                  { key: '0', label: 'Go Back', desc: 'Previous menu' },
                  { key: '*', label: 'Main Menu', desc: 'Start over' },
                  { key: '#', label: 'Send Input', desc: 'Confirm entry' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <span style={{ width: 28, height: 28, background: 'linear-gradient(135deg, var(--wave-cyan), var(--ocean-blue))', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>{item.key}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{item.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)' }}>{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Mobile phone UI */}
          <div style={{ position: 'sticky', top: 100 }}>
            <div style={{
              width: 300, margin: '0 auto',
              background: 'linear-gradient(180deg, #1a1a2e, #16213e)',
              borderRadius: 40,
              padding: '16px 16px 24px',
              boxShadow: '0 30px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)',
              border: '2px solid rgba(255,255,255,0.1)',
              position: 'relative',
            }}>
              {/* Speaker */}
              <div style={{ width: 60, height: 6, background: 'rgba(255,255,255,0.15)', borderRadius: 3, margin: '0 auto 12px', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5)' }} />

              {/* Screen */}
              <div style={{
                background: callActive ? 'linear-gradient(180deg, #0a1628, #061018)' : 'linear-gradient(180deg, #111827, #0a0f1a)',
                borderRadius: 20, padding: 16, marginBottom: 14,
                border: '1px solid rgba(0,180,216,0.2)',
                minHeight: 180,
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
              }}>
                {/* Status bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>
                    {callActive ? '📶 CALL ACTIVE' : '📶 WavePort'}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>
                    {new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}
                  </span>
                </div>

                {/* Call info */}
                {callActive ? (
                  <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>📞</div>
                    <div style={{ color: 'var(--wave-cyan)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>WavePort Helpline</div>
                    <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', marginBottom: 8 }}>1800-WAVE-PORT</div>
                    <div style={{ fontFamily: 'monospace', color: '#00c864', fontSize: '1rem', fontWeight: 700 }}>{formatTime(callTime)}</div>
                    {isSpeaking && (
                      <div style={{ display: 'flex', gap: 3, marginTop: 10, alignItems: 'flex-end' }}>
                        {[1,2,3,4,5,4,3,2].map((h, i) => (
                          <div key={i} style={{ width: 4, height: h*4, background: 'var(--wave-cyan)', borderRadius: 2, animation: `soundwave 0.4s ease-in-out infinite`, animationDelay: `${i*0.07}s`, opacity: 0.8 }} />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: 8 }}>🐟</div>
                    <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem' }}>WavePort</div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.7rem', marginTop: 4 }}>Fisheries Helpline</div>
                  </div>
                )}

                {/* Dialed number display */}
                <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: '8px 12px', minHeight: 36, display: 'flex', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'monospace', fontSize: '1.1rem', color: '#fff', letterSpacing: '0.15em', flex: 1 }}>
                    {dialed || <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem' }}>Dial pad ready</span>}
                  </span>
                  {dialed && (
                    <button onClick={() => setDialed(prev => prev.slice(0,-1))} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '1rem', padding: '0 4px' }}>⌫</button>
                  )}
                </div>
              </div>

              {/* Keypad */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                {KEYS.map((row, ri) => (
                  <div key={ri} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    {row.map(key => (
                      <button
                        key={key}
                        onClick={() => handleKey(key)}
                        disabled={!callActive && key !== '#' && key !== '*'}
                        style={{
                          background: callActive
                            ? key === '*' ? 'rgba(255,180,0,0.2)' : key === '#' ? 'rgba(0,180,216,0.2)' : 'linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.06))'
                            : 'rgba(255,255,255,0.04)',
                          border: `1px solid ${callActive ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.07)'}`,
                          borderRadius: 14,
                          padding: '14px 8px 10px',
                          cursor: callActive ? 'pointer' : 'default',
                          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                          transition: 'all 0.15s',
                          opacity: callActive ? 1 : 0.35,
                          boxShadow: callActive ? '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)' : 'none',
                        }}
                        onMouseDown={e => { if(callActive) e.currentTarget.style.transform = 'scale(0.92)'; }}
                        onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                      >
                        <span style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 600, fontFamily: 'monospace', lineHeight: 1 }}>{key}</span>
                        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.5rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{KEY_LABELS[key]}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>

              {/* Call / End buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  onClick={startCall}
                  disabled={callActive}
                  style={{
                    background: callActive ? 'rgba(0,200,100,0.3)' : 'linear-gradient(135deg, #00c864, #00a050)',
                    border: 'none', borderRadius: 50, padding: '14px',
                    color: '#fff', fontSize: '1.5rem', cursor: callActive ? 'default' : 'pointer',
                    boxShadow: callActive ? 'none' : '0 4px 15px rgba(0,200,100,0.4)',
                    transition: 'all 0.3s', opacity: callActive ? 0.5 : 1,
                  }}
                >📞</button>
                <button
                  onClick={endCall}
                  disabled={!callActive}
                  style={{
                    background: !callActive ? 'rgba(255,107,107,0.2)' : 'linear-gradient(135deg, #ff4444, #cc2222)',
                    border: 'none', borderRadius: 50, padding: '14px',
                    color: '#fff', fontSize: '1.5rem', cursor: !callActive ? 'default' : 'pointer',
                    boxShadow: !callActive ? 'none' : '0 4px 15px rgba(255,68,68,0.4)',
                    transition: 'all 0.3s', opacity: !callActive ? 0.4 : 1,
                  }}
                >📵</button>
              </div>

              {/* Home button */}
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'rgba(255,255,255,0.05)' }} onClick={() => { if(callActive) handleKey('*'); }}>
                  <div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)' }} />
                </div>
              </div>
            </div>

            {/* Usage tip */}
            <div style={{ marginTop: 20, background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.2)', borderRadius: 14, padding: 16, fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
              <div style={{ fontWeight: 600, color: 'var(--wave-cyan)', marginBottom: 6 }}>📋 How to use:</div>
              <div>1. Press 📞 to start the call</div>
              <div>2. Listen to the menu (voice reads it)</div>
              <div>3. Press number keys to navigate</div>
              <div>4. Press * to go to main menu</div>
              <div>5. Press 0 to go back</div>
              <div>6. Press # to confirm input</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes soundwave {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(2); }
        }
      `}</style>
    </div>
  );
}
