const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

const FAKE_DOMAINS = ['freesubsidy.com','fishsubsidy.net','subsidygrant.tk','fishermanhelp.xyz','karnatakasubsidy.ml','freefishboat.ga','fishscheme2024.cf','nmmf-india.net','pm-fisheries.xyz','pmmsy-apply.tk'];
const FAKE_PATTERNS = [/free.*subsidy.*click/i,/win.*boat.*free/i,/govt.*grant.*apply.*now/i,/otp.*share.*subsidy/i,/bank.*details.*subsidy/i];
const LEGIT = ['imd.gov.in','incois.gov.in','fisheries.kar.nic.in','karnataka.gov.in','pmmsy.dof.gov.in','dof.gov.in'];

function analyzeUrl(url) {
  const result = { url, isSuspicious:false, riskLevel:'low', riskScore:0, flags:[], recommendation:'safe' };
  try {
    const parsed = new URL(url.startsWith('http') ? url : `http://${url}`);
    const domain = parsed.hostname.toLowerCase().replace('www.','');
    if (FAKE_DOMAINS.some(d => domain.includes(d))) { result.riskScore += 90; result.flags.push('Domain is on known fraud blacklist'); }
    if (LEGIT.some(d => domain.endsWith(d))) { result.riskScore -= 50; result.flags.push('✅ Verified government domain'); }
    if (['.tk','.ml','.ga','.cf','.xyz','.pw'].some(t => domain.endsWith(t))) { result.riskScore += 40; result.flags.push('Suspicious domain extension'); }
    if (['bit.ly','tinyurl.com','t.me','wa.me'].some(d => domain.includes(d))) { result.riskScore += 25; result.flags.push('Shortened URL — destination hidden'); }
    if (parsed.protocol === 'http:' && !domain.includes('localhost')) { result.riskScore += 20; result.flags.push('Not using HTTPS'); }
    if (/subsidy|grant|free.*boat|scheme.*apply/.test(url.toLowerCase())) { result.riskScore += 30; result.flags.push('Contains subsidy/scheme keywords'); }
    if (/otp|bank.*detail|account.*number|password/.test(url.toLowerCase())) { result.riskScore += 50; result.flags.push('⚠️ URL asks for OTP/bank details — NEVER share!'); }
  } catch { result.riskScore += 35; result.flags.push('Invalid URL'); }
  if (result.riskScore >= 60) { result.isSuspicious=true; result.riskLevel='high'; result.recommendation='BLOCK — Do not visit. Report to 1930.'; }
  else if (result.riskScore >= 30) { result.isSuspicious=true; result.riskLevel='medium'; result.recommendation='CAUTION — Verify via official channels.'; }
  else result.recommendation='Appears safe. Always verify at official portals.';
  return result;
}

function analyzeMessage(text) {
  let riskScore = 0; const flags = [];
  FAKE_PATTERNS.forEach(p => { if (p.test(text)) { riskScore += 40; flags.push('Matches known fraud pattern'); } });
  if (/share.*otp|otp.*share|send.*otp/i.test(text)) { riskScore += 80; flags.push('🚨 Asking to share OTP — ALWAYS fraud!'); }
  if (/send.*money|transfer.*rs|pay.*advance.*subsidy/i.test(text)) { riskScore += 90; flags.push('🚨 Asking for money to receive subsidy — FRAUD!'); }
  if (/bank.*account|account.*number|ifsc.*code/i.test(text)) { riskScore += 60; flags.push('⚠️ Asking for bank details'); }
  return {
    isSuspicious: riskScore >= 30,
    riskLevel: riskScore >= 60 ? 'high' : riskScore >= 30 ? 'medium' : 'low',
    riskScore: Math.min(riskScore, 100), flags:[...new Set(flags)],
    recommendation: riskScore >= 60 ? 'FRAUD ALERT: Block sender and call 1930' : riskScore >= 30 ? 'SUSPICIOUS: Do not share information.' : 'Low risk.'
  };
}

router.post('/check-url', protect, (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ success:false, message:'URL required' });
  res.json({ success:true, result:analyzeUrl(url) });
});
router.post('/check-message', protect, (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ success:false, message:'Message required' });
  res.json({ success:true, result:analyzeMessage(message) });
});
router.get('/tips', (req, res) => {
  res.json({ success:true,
    tips:[
      { title:'OTP Safety', desc:'Government schemes NEVER ask for OTP. Always fraud.', icon:'🔒' },
      { title:'Official Portals Only', desc:'Apply at pmmsy.dof.gov.in or fisheries.kar.nic.in only.', icon:'🌐' },
      { title:'No Advance Payment', desc:'Legitimate subsidies never require advance payment.', icon:'💰' },
      { title:'Verify Weather Alerts', desc:'Trust only IMD (imd.gov.in) or INCOIS (incois.gov.in).', icon:'🌤️' },
      { title:'Report Fraud', desc:'Cyber Crime helpline: 1930 or cybercrime.gov.in', icon:'🚨' },
      { title:'GPS Safety', desc:'Never share GPS location with unknown apps.', icon:'📍' },
    ],
    emergencyContacts:[
      { name:'Cyber Crime Helpline', number:'1930' },
      { name:'Karnataka Fisheries', number:'080-22032440' },
      { name:'Coast Guard', number:'1554' },
      { name:'INCOIS Weather', number:'040-23895011' },
    ]
  });
});
module.exports = { router, analyzeUrl, analyzeMessage };
