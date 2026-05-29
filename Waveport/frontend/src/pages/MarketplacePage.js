import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { value:'all', label:'🌊 All' },
  { value:'saltwater', label:'🐟 Saltwater' },
  { value:'freshwater', label:'🐠 Freshwater' },
  { value:'prawn', label:'🦐 Prawns' },
  { value:'shellfish', label:'🦪 Shellfish' },
  { value:'crab', label:'🦀 Crab' },
  { value:'squid', label:'🦑 Squid' },
  { value:'exotic', label:'✨ Exotic' },
];

// 28 fish — 4 per category, each with unique image + details
const MOCK_FISH = [
  // SALTWATER (6)
  { _id:'m1', name:'Pomfret (Silver)', nameKannada:'ಬಂಗುಡೆ', category:'saltwater', price:450, quantity:20, unit:'kg', isFresh:true, isAvailable:true, rating:4.8, sold:180, images:['https://images.pexels.com/photos/3296279/pexels-photo-3296279.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Mohammed Ali', catchLocation:'Arabian Sea', description:'Premium silver pomfret caught fresh this morning. Buttery, delicate flavour. Festive favourite.' },
  { _id:'m2', name:'Kingfish (Surmai)', nameKannada:'ಇಸ್ವಾನ್', category:'saltwater', price:380, quantity:25, unit:'kg', isFresh:true, isAvailable:true, rating:4.6, sold:150, images:['https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Mohammed Ali', catchLocation:'Arabian Sea', description:'King of coastal Karnataka. Firm, bold flavour. Best for tawa fry and Mangalorean curry.' },
  { _id:'m3', name:'Mackerel (Bangda)', nameKannada:'ಬಾಂಗ್ಡಾ', category:'saltwater', price:160, quantity:60, unit:'kg', isFresh:true, isAvailable:true, rating:4.4, sold:380, images:['https://images.pexels.com/photos/3296278/pexels-photo-3296278.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Rajan Kumar', catchLocation:'Mangalore', description:'Most popular affordable fish on the Karnataka coast. Highest omega-3 of common fish.' },
  { _id:'m4', name:'Hilsa (Ilish)', nameKannada:'ಪಾಲ್ವೆ', category:'saltwater', price:600, quantity:10, unit:'kg', isFresh:true, isAvailable:true, rating:4.9, sold:90, images:['https://images.pexels.com/photos/3296280/pexels-photo-3296280.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Pradeep Rao', catchLocation:'Bay of Bengal', description:'Queen of fish. Unmatched taste and aroma. Highest omega-3. Seasonal treasure.' },
  { _id:'m5', name:'Red Snapper', nameKannada:'ಕೆಂಪು ಮೀನು', category:'saltwater', price:340, quantity:18, unit:'kg', isFresh:true, isAvailable:true, rating:4.5, sold:200, images:['https://images.pexels.com/photos/128756/pexels-photo-128756.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Pradeep Rao', catchLocation:'Arabian Sea', description:'Vibrant red snapper. Delicate mild white flesh. Low calorie, high protein.' },
  { _id:'m6', name:'Tuna (Kattla)', nameKannada:'ಟ್ಯೂನಾ', category:'saltwater', price:320, quantity:22, unit:'kg', isFresh:true, isAvailable:true, rating:4.5, sold:130, images:['https://images.pexels.com/photos/2253321/pexels-photo-2253321.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Mohammed Ali', catchLocation:'Deep Arabian Sea', description:'Fresh skipjack tuna from deep waters. Meaty, flavourful, perfect for steaks and curries.' },

  // FRESHWATER (4)
  { _id:'m7', name:'Rohu', nameKannada:'ರೋಹು', category:'freshwater', price:180, quantity:50, unit:'kg', isFresh:true, isAvailable:true, rating:4.5, sold:320, images:['https://images.pexels.com/photos/4553111/pexels-photo-4553111.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Rajan Kumar', catchLocation:'Udupi Ponds', description:'Most popular freshwater fish. Rich in protein and omega-3. Perfect for everyday curry.' },
  { _id:'m8', name:'Catla', nameKannada:'ಕಟ್ಲಾ', category:'freshwater', price:210, quantity:40, unit:'kg', isFresh:true, isAvailable:true, rating:4.3, sold:290, images:['https://images.pexels.com/photos/2148217/pexels-photo-2148217.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Rajan Kumar', catchLocation:'Mangalore Farms', description:'Large-headed freshwater carp. Firm flaky flesh. Excellent for rich curries.' },
  { _id:'m9', name:'Mrigal Carp', nameKannada:'ಮೃಗಲ', category:'freshwater', price:195, quantity:35, unit:'kg', isFresh:true, isAvailable:true, rating:4.2, sold:160, images:['https://images.pexels.com/photos/3738673/pexels-photo-3738673.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Rajan Kumar', catchLocation:'Udupi Freshwater Farm', description:'Silver carp with mild sweet flavour. Low fat, high protein. Great for light preparations.' },
  { _id:'m10', name:'Tilapia', nameKannada:'ತಿಲಾಪಿಯಾ', category:'freshwater', price:150, quantity:55, unit:'kg', isFresh:true, isAvailable:true, rating:4.0, sold:210, images:['https://images.pexels.com/photos/3296277/pexels-photo-3296277.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Rajan Kumar', catchLocation:'Udupi Fish Farm', description:'Mild white flesh, easy to cook. Most affordable freshwater fish. Versatile.' },

  // PRAWN (4)
  { _id:'m11', name:'Tiger Prawns', nameKannada:'ಚಿಂಗುಡಿ', category:'prawn', price:520, quantity:15, unit:'kg', isFresh:true, isAvailable:true, rating:4.7, sold:240, images:['https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Suresh Naik', catchLocation:'Karwar', description:'Jumbo tiger prawns from Karwar. Sweet firm flesh. Best butter garlic or biryani.' },
  { _id:'m12', name:'White Prawns', nameKannada:'ಬಿಳಿ ಚಿಂಗುಡಿ', category:'prawn', price:380, quantity:25, unit:'kg', isFresh:true, isAvailable:true, rating:4.5, sold:195, images:['https://images.pexels.com/photos/3296298/pexels-photo-3296298.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Suresh Naik', catchLocation:'Udupi Coast', description:'Tender white prawns with sweet flavour. Ideal for curries, fry, and biryani.' },
  { _id:'m13', name:'Lobster', nameKannada:'ಲಾಬ್ಸ್ಟರ್', category:'prawn', price:1200, quantity:5, unit:'kg', isFresh:true, isAvailable:true, rating:4.9, sold:45, images:['https://images.pexels.com/photos/2534986/pexels-photo-2534986.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Pradeep Rao', catchLocation:'Deep Arabian Sea', description:'Fresh whole lobster. Premium delicacy. Sweet, rich meat. Perfect for thermidor or grilled.' },
  { _id:'m14', name:'Baby Shrimp', nameKannada:'ಸಣ್ಣ ಚಿಂಗುಡಿ', category:'prawn', price:280, quantity:40, unit:'kg', isFresh:true, isAvailable:true, rating:4.3, sold:170, images:['https://images.pexels.com/photos/3762411/pexels-photo-3762411.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Suresh Naik', catchLocation:'Karwar Bay', description:'Small sweet shrimp. Perfect for prawn fry, prawn pickle, and coastal Karnataka snacks.' },

  // SHELLFISH (4)
  { _id:'m15', name:'Oysters', nameKannada:'ಚಿಪ್ಪಿ', category:'shellfish', price:240, quantity:35, unit:'kg', isFresh:true, isAvailable:true, rating:4.1, sold:75, images:['https://images.pexels.com/photos/3763847/pexels-photo-3763847.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Suresh Naik', catchLocation:'Udupi Coast', description:"Nature's multivitamin. Plump, briny oysters from clean Karnataka coastal waters. Rich in zinc." },
  { _id:'m16', name:'Clams (Tisreo)', nameKannada:'ತಿಸ್ರ್ಯೋ', category:'shellfish', price:180, quantity:30, unit:'kg', isFresh:true, isAvailable:true, rating:4.4, sold:120, images:['https://images.pexels.com/photos/3296293/pexels-photo-3296293.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Mohammed Ali', catchLocation:'Goa Border Coast', description:'Small sweet clams, a Goan-Karnataka coastal staple. Best in garlic, toddy-vinegar masala.' },
  { _id:'m17', name:'Mussels (Kalve)', nameKannada:'ಕಾಲ್ವೆ', category:'shellfish', price:160, quantity:45, unit:'kg', isFresh:true, isAvailable:true, rating:4.3, sold:90, images:['https://images.pexels.com/photos/3296292/pexels-photo-3296292.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Mohammed Ali', catchLocation:'Malpe Harbour', description:'Fresh mussels from Malpe rocks. Steamed with coconut masala or in spicy curry.' },
  { _id:'m18', name:'Scallops', nameKannada:'ಸ್ಕ್ಯಾಲಪ್', category:'shellfish', price:420, quantity:10, unit:'kg', isFresh:true, isAvailable:true, rating:4.6, sold:50, images:['https://images.pexels.com/photos/3296295/pexels-photo-3296295.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Pradeep Rao', catchLocation:'Arabian Sea', description:'Premium scallops. Sweet, tender, melt-in-mouth. Pan-seared with butter or in pasta.' },

  // CRAB (3)
  { _id:'m19', name:'Mud Crab', nameKannada:'ಏಡಿ', category:'crab', price:680, quantity:8, unit:'kg', isFresh:true, isAvailable:true, rating:4.8, sold:60, images:['https://images.pexels.com/photos/699987/pexels-photo-699987.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Mohammed Ali', catchLocation:'Udupi Backwaters', description:'Live mud crabs from Udupi mangroves. Succulent sweet meat. Karnataka coastal delicacy.' },
  { _id:'m20', name:'Blue Swimming Crab', nameKannada:'ನೀಲಿ ಏಡಿ', category:'crab', price:450, quantity:12, unit:'kg', isFresh:true, isAvailable:true, rating:4.5, sold:80, images:['https://images.pexels.com/photos/3296299/pexels-photo-3296299.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Suresh Naik', catchLocation:'Karwar Coast', description:'Blue crab with delicate sweet flesh. Great for crab soup, masala or steamed whole.' },
  { _id:'m21', name:'Rock Crab', nameKannada:'ಬಂಡೆ ಏಡಿ', category:'crab', price:390, quantity:15, unit:'kg', isFresh:true, isAvailable:true, rating:4.2, sold:65, images:['https://images.pexels.com/photos/3296300/pexels-photo-3296300.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Pradeep Rao', catchLocation:'Malpe Rocks', description:'Small but flavourful rock crab caught from coastal rocks. Rich broth, excellent in soup.' },

  // SQUID (3)
  { _id:'m22', name:'Squid (Calamari)', nameKannada:'ಕಪ್ಪೆ ಮೀನು', category:'squid', price:290, quantity:30, unit:'kg', isFresh:true, isAvailable:true, rating:4.2, sold:120, images:['https://images.pexels.com/photos/566343/pexels-photo-566343.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Suresh Naik', catchLocation:'Karwar', description:'Fresh squid from Karwar deep sea. Tender when cooked right. Great calamari fry or curry.' },
  { _id:'m23', name:'Cuttlefish (Mandeli)', nameKannada:'ಕಟ್ಲ್ ಫಿಶ್', category:'squid', price:260, quantity:20, unit:'kg', isFresh:true, isAvailable:true, rating:4.0, sold:85, images:['https://images.pexels.com/photos/3296285/pexels-photo-3296285.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Suresh Naik', catchLocation:'Arabian Sea', description:'Meaty cuttlefish with ink sac intact. Rich in flavour. Best in dry masala or stir fry.' },
  { _id:'m24', name:'Octopus', nameKannada:'ಆಕ್ಟೋಪಸ್', category:'squid', price:350, quantity:10, unit:'kg', isFresh:true, isAvailable:true, rating:4.3, sold:60, images:['https://images.pexels.com/photos/3296282/pexels-photo-3296282.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Pradeep Rao', catchLocation:'Deep Arabian Sea', description:'Tender octopus, slow-cooked or grilled. High protein, unique flavour. Mediterranean or Kerala style.' },

  // EXOTIC (4)
  { _id:'m25', name:'Barramundi (Bhetki)', nameKannada:'ಭೆಟ್ಕಿ', category:'exotic', price:480, quantity:12, unit:'kg', isFresh:true, isAvailable:true, rating:4.7, sold:110, images:['https://images.pexels.com/photos/3296281/pexels-photo-3296281.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Pradeep Rao', catchLocation:'Goa Border', description:"Chef's choice. Buttery mild white flesh. Farm raised. Premium for special occasions." },
  { _id:'m26', name:'Sole Fish (Manthal)', nameKannada:'ಮಂಥಲ', category:'exotic', price:420, quantity:8, unit:'kg', isFresh:true, isAvailable:true, rating:4.6, sold:70, images:['https://images.pexels.com/photos/3296283/pexels-photo-3296283.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Mohammed Ali', catchLocation:'Arabian Sea Floor', description:'Flat sole fish from sea bed. Extremely tender, mild, white flesh. Coastal Karnataka delicacy.' },
  { _id:'m27', name:'Seer Fish (Visonu)', nameKannada:'ವಿಸ್ಸೊನು', category:'exotic', price:560, quantity:6, unit:'kg', isFresh:true, isAvailable:true, rating:4.8, sold:95, images:['https://images.pexels.com/photos/3296284/pexels-photo-3296284.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Pradeep Rao', catchLocation:'Arabian Sea', description:'Premium seer fish. Rich, firm, white flesh. Excellent for Goan caldine or tawa fry.' },
  { _id:'m28', name:'Shark (Baby)', nameKannada:'ಶಾರ್ಕ್', category:'exotic', price:320, quantity:14, unit:'kg', isFresh:true, isAvailable:true, rating:4.1, sold:55, images:['https://images.pexels.com/photos/3296286/pexels-photo-3296286.jpeg?auto=compress&cs=tinysrgb&w=600'], fishermanName:'Mohammed Ali', catchLocation:'Deep Sea', description:'Small baby shark. Dense, meaty flesh. Traditional coastal Karnataka dried shark curry (sukka).' },
];

// Also add to FishDetailPage MOCK_DETAILS stub for newer IDs
const EXTRA_IDS = ['m13','m14','m15','m16','m17','m18','m19','m20','m21','m22','m23','m24','m25','m26','m27','m28'];

const FishCard = ({ fish, onAddToCart, onViewDetails }) => {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const fallback = 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=600';

  return (
    <div className="fish-card" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ position:'relative', display:'flex', flexDirection:'column', cursor:'pointer' }}>
      <div style={{ position:'relative', overflow:'hidden', height:200 }}>
        <img
          src={imgErr ? fallback : (fish.images?.[0] || fallback)}
          alt={fish.name}
          style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.5s ease', transform: hovered ? 'scale(1.09)' : 'scale(1)' }}
          onError={() => setImgErr(true)}
        />
        <div style={{ position:'absolute', top:10, left:10, display:'flex', flexDirection:'column', gap:4 }}>
          {fish.isFresh && <span className="badge badge-success" style={{ fontSize:'0.7rem' }}>✓ Fresh</span>}
          {fish.quantity < 5 && <span className="badge badge-danger" style={{ fontSize:'0.7rem' }}>Low Stock</span>}
        </div>
        {fish.rating && (
          <div style={{ position:'absolute', top:10, right:10, background:'rgba(0,0,0,0.75)', backdropFilter:'blur(4px)', borderRadius:20, padding:'3px 10px', fontSize:'0.75rem' }}>
            ⭐ {fish.rating}
          </div>
        )}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(6,14,31,0.92), transparent)', opacity: hovered ? 1 : 0, transition:'opacity 0.3s', display:'flex', alignItems:'flex-end', justifyContent:'center', paddingBottom:14, gap:8 }}>
          <button onClick={() => onViewDetails(fish._id)} className="btn-secondary" style={{ fontSize:'0.78rem', padding:'6px 14px' }}>Details</button>
          <button onClick={() => onAddToCart(fish)} className="btn-primary" style={{ fontSize:'0.78rem', padding:'6px 14px' }}>+ Cart</button>
        </div>
      </div>
      <div style={{ padding:'14px 16px', flex:1, display:'flex', flexDirection:'column' }}>
        <h3 style={{ fontSize:'1rem', marginBottom:2, fontFamily:'Cormorant Garamond,serif' }}>{fish.name}</h3>
        {fish.nameKannada && <span style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.4)', marginBottom:6 }}>{fish.nameKannada}</span>}
        <p style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.52)', marginBottom:10, lineHeight:1.55, flex:1 }}>
          {fish.description?.slice(0,72)}...
        </p>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <span style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'1.4rem', fontWeight:700, color:'var(--sand-gold)' }}>₹{fish.price}</span>
            <span style={{ color:'rgba(255,255,255,0.35)', fontSize:'0.78rem' }}>/{fish.unit}</span>
          </div>
          <span style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.35)' }}>{fish.sold} sold</span>
        </div>
        <div style={{ marginTop:8, fontSize:'0.72rem', color:'rgba(255,255,255,0.35)', display:'flex', gap:8 }}>
          <span>📍 {fish.catchLocation}</span>
        </div>
      </div>
    </div>
  );
};

const MarketplacePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [fish, setFish] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    const fetchFish = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ sort, ...(category !== 'all' && { category }) });
        const { data } = await axios.get(`/api/fish?${params}`);
        if (data.success && data.fish.length > 0) { setFish(data.fish); return; }
      } catch { /* fall through */ }
      setFish(MOCK_FISH);
      setLoading(false);
    };
    fetchFish();
    setLoading(false);
  }, [category, sort]);

  const handleAddToCart = (fish) => {
    if (!user) { toast('Login to add to cart', { icon:'🔒' }); navigate('/login'); return; }
    if (user.role !== 'buyer') { toast.error('Only buyers can purchase fish'); return; }
    addToCart(fish, 1);
    toast.success(`${fish.name} added to cart! 🛒`, {
      style:{ background:'rgba(6,14,31,0.97)', border:'1px solid rgba(0,200,232,0.3)', color:'#fff' }
    });
  };

  // Filter + search + sort
  const displayed = fish
    .filter(f => category === 'all' || f.category === category)
    .filter(f => !search || f.name.toLowerCase().includes(search.toLowerCase()) || f.nameKannada?.includes(search))
    .sort((a,b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      if (sort === 'popular') return (b.sold||0) - (a.sold||0);
      if (sort === 'rating') return (b.rating||0) - (a.rating||0);
      return 0;
    });

  return (
    <div style={{ background:'var(--dark-depth)', minHeight:'100vh' }}>
      <Navbar />

      {/* Hero */}
      <div style={{ background:'linear-gradient(135deg,rgba(6,14,31,1),rgba(15,52,96,0.6))', borderBottom:'1px solid rgba(0,200,232,0.12)', padding:'100px 40px 40px' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <h1 style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'clamp(2rem,4vw,3rem)', marginBottom:8 }}>
            Fresh Fish <span style={{ color:'var(--wave-cyan)' }}>Marketplace</span>
          </h1>
          <p style={{ color:'rgba(255,255,255,0.52)', marginBottom:28, fontSize:'1rem' }}>
            {displayed.length} listings · Sourced fresh from Karnataka's coast
          </p>

          {/* Search + Sort */}
          <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:24 }}>
            <div style={{ flex:1, minWidth:240, position:'relative' }}>
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'rgba(255,255,255,0.35)', fontSize:'1rem' }}>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search fish by name..." className="form-input" style={{ paddingLeft:40 }} />
            </div>
            <select value={sort} onChange={e => setSort(e.target.value)} className="form-input" style={{ width:180 }}>
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {/* Category pills */}
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {CATEGORIES.map(cat => (
              <button key={cat.value} onClick={() => setCategory(cat.value)}
                style={{ padding:'8px 18px', borderRadius:50, border:`1px solid ${category === cat.value ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.12)'}`, background: category === cat.value ? 'rgba(0,200,232,0.15)' : 'rgba(255,255,255,0.04)', color: category === cat.value ? 'var(--wave-cyan)' : 'rgba(255,255,255,0.55)', fontFamily:'Plus Jakarta Sans,sans-serif', fontWeight:600, cursor:'pointer', transition:'all 0.22s', fontSize:'0.85rem' }}>
                {cat.label}
                {category === cat.value && (
                  <span style={{ marginLeft:6, background:'var(--wave-cyan)', color:'#000', borderRadius:50, padding:'1px 7px', fontSize:'0.7rem', fontWeight:700 }}>
                    {MOCK_FISH.filter(f => cat.value === 'all' || f.category === cat.value).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'36px 24px 60px' }}>
        {loading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(270px,1fr))', gap:22 }}>
            {[...Array(8)].map((_,i) => (
              <div key={i} style={{ height:360, borderRadius:20, background:'linear-gradient(90deg,rgba(255,255,255,0.04) 25%,rgba(255,255,255,0.08) 50%,rgba(255,255,255,0.04) 75%)', backgroundSize:'200% 100%', animation:'shimmer 1.5s infinite' }} />
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div style={{ textAlign:'center', padding:80 }}>
            <div style={{ fontSize:'4rem', marginBottom:16 }}>🔍</div>
            <h3 style={{ color:'var(--wave-cyan)' }}>No fish found</h3>
            <p style={{ color:'rgba(255,255,255,0.4)' }}>Try adjusting your search or category filter.</p>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(270px,1fr))', gap:22 }}>
            {displayed.map(f => (
              <FishCard key={f._id} fish={f}
                onAddToCart={handleAddToCart}
                onViewDetails={id => navigate(`/fish/${id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketplacePage;
